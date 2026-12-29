"use server";

import { getDictionary } from "@/dictionaries";
import { hasLocale, defaultLocale, type Locale } from "@/lib/i18n";
import { sendFormEmail } from "@/lib/mail";

export type FormState = {
  status: "idle" | "success" | "error";
  errors?: Record<string, string>;
  message?: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+()\d\s.-]{7,20}$/;

const str = (fd: FormData, key: string, max = 2000) => String(fd.get(key) ?? "").trim().slice(0, max);

function localeOf(fd: FormData): Locale {
  const l = str(fd, "lang", 5);
  return hasLocale(l) ? l : defaultLocale;
}

export async function submitContact(_prev: FormState, fd: FormData): Promise<FormState> {
  const lang = localeOf(fd);
  const t = getDictionary(lang);
  if (str(fd, "company_website")) return { status: "success" };

  const errors: Record<string, string> = {};
  const fullName = str(fd, "fullName", 120);
  const email = str(fd, "email", 200);
  const phone = str(fd, "phone", 40);
  const topicKey = str(fd, "topic", 20);
  const message = str(fd, "message", 6000);

  if (!fullName) errors.fullName = t.errors.required;
  if (!email) errors.email = t.errors.required;
  else if (!EMAIL_RE.test(email)) errors.email = t.errors.email;
  if (phone && (!PHONE_RE.test(phone) || phone.replace(/\D/g, "").length < 7)) errors.phone = t.errors.phone;
  if (!message) errors.message = t.errors.required;
  if (Object.keys(errors).length) return { status: "error", errors, message: t.errors.form };

  const topics = getDictionary("en").contact.topics;
  const topic = topics[topicKey as keyof typeof topics] ?? topics.other;
  const sent = await sendFormEmail({
    subject: `Website message: ${topic} (${fullName})`,
    replyTo: email,
    fields: [
      { label: "Topic", value: topic },
      { label: "Full name", value: fullName },
      { label: "Email", value: email },
      { label: "Phone", value: phone },
      { label: "Message", value: message },
      { label: "Client language", value: lang === "fr" ? "French" : "English" },
    ],
  });
  return sent.ok ? { status: "success" } : { status: "error", message: t.errors.send };
}
