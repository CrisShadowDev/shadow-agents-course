// GET /api/download?session_id=..., the course guide delivery.
// The guide file lives in content/course-guide.md, OUTSIDE public/,
// so it is never served as a static asset. This route streams it
// only after verifyCourseDelivery proves, against Stripe's own
// session record, that the session paid for a course tier on this
// store. Anyone without a paid session gets a 403 and no file.
import { readFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { verifyCourseDelivery } from "@/lib/stripe/delivery";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const sessionId = new URL(req.url).searchParams.get("session_id");
  const check = await verifyCourseDelivery(sessionId);
  if (!check.ok) {
    return NextResponse.json(
      {
        ok: false,
        error: "delivery_not_verified",
        message:
          "This download opens after a completed course purchase. If you just paid, use the download button on your success page.",
      },
      { status: 403 },
    );
  }

  const filePath = path.join(process.cwd(), "content", "course-guide.md");
  const data = await readFile(filePath);
  return new NextResponse(data, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition":
        'attachment; filename="Shadow-Agents-Course-Guide.md"',
      "Cache-Control": "private, no-store",
    },
  });
}
