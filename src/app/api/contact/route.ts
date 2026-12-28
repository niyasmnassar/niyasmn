import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

const EMAIL = process.env.CONTACT_EMAIL ?? "niyasmn786@gmail.com";
const SMTP_HOST = process.env.SMTP_HOST ?? "smtp.gmail.com";
const SMTP_PORT = Number(process.env.SMTP_PORT ?? "465");
const SMTP_SECURE = (process.env.SMTP_SECURE ?? "true") === "true";
const SMTP_USER = process.env.SMTP_USER ?? EMAIL;
const SMTP_PASS = process.env.SMTP_PASS;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, topic, message, company } = body ?? {};

    if (typeof name !== "string" || !name.trim()) {
      return NextResponse.json({ error: "Name is required." }, { status: 400 });
    }

    if (typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json({ error: "Valid email is required." }, { status: 400 });
    }

    if (typeof message !== "string" || message.trim().length < 10) {
      return NextResponse.json({ error: "Message is required." }, { status: 400 });
    }

    if (company && typeof company === "string") {
      return NextResponse.json({ error: "Bot submission detected." }, { status: 400 });
    }

    const payload = {
      name: name.trim(),
      email: email.trim(),
      topic: typeof topic === "string" ? topic : "General",
      message: message.trim(),
      receivedAt: new Date().toISOString(),
    };

    if (!SMTP_PASS) {
      console.warn("SMTP_PASS missing; skipping nodemailer send for contact form.", payload);
      return NextResponse.json({
        success: true,
        email: EMAIL,
        message: "Your message has been received. Add SMTP credentials to enable email delivery.",
      });
    }

    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_SECURE,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: `"${payload.name}" <${SMTP_USER}>`,
      to: EMAIL,
      replyTo: payload.email,
      subject: `Website enquiry: ${payload.topic}`,
      text: `${payload.name} (${payload.email}) sent a message via your website.\n\nTopic: ${payload.topic}\n\n${payload.message}`,
      html: `
        <h2>New website enquiry</h2>
        <p><strong>Name:</strong> ${payload.name}</p>
        <p><strong>Email:</strong> ${payload.email}</p>
        <p><strong>Topic:</strong> ${payload.topic}</p>
        <p><strong>Sent:</strong> ${payload.receivedAt}</p>
        <div>
          <p><strong>Message:</strong></p>
          <p>${payload.message.replace(/\n/g, "<br />")}</p>
        </div>
      `,
    });

    return NextResponse.json({
      success: true,
      email: EMAIL,
      message: "Your message has been received.",
    });
  } catch (error) {
    console.error("Contact route error", error);
    return NextResponse.json({ error: "Something went wrong while sending your message." }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ ok: true, email: EMAIL, route: "/api/contact" });
}