import { NextRequest, NextResponse } from "next/server";
import { google } from "googleapis";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.accessToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const maxResults = parseInt(searchParams.get("count") || "15");

    const oauth2Client = new google.auth.OAuth2();
    oauth2Client.setCredentials({
      access_token: session.accessToken,
    });

    const gmail = google.gmail({ version: "v1", auth: oauth2Client });

    // Fetch message list
    const listResponse = await gmail.users.messages.list({
      userId: "me",
      maxResults: maxResults,
    });

    const messages = listResponse.data.messages || [];

    // Fetch full details for each message
    const emailPromises = messages.map(async (message) => {
      const msg = await gmail.users.messages.get({
        userId: "me",
        id: message.id!,
        format: "full",
      });

      const headers = msg.data.payload?.headers || [];
      const fromHeader = headers.find((h) => h.name === "From");
      const subjectHeader = headers.find((h) => h.name === "Subject");
      const dateHeader = headers.find((h) => h.name === "Date");

      // Extract body
      let body = "";
      if (msg.data.payload?.parts) {
        const textPart = msg.data.payload.parts.find(
          (part) => part.mimeType === "text/plain"
        );
        if (textPart?.body?.data) {
          body = Buffer.from(textPart.body.data, "base64").toString("utf-8");
        }
      } else if (msg.data.payload?.body?.data) {
        body = Buffer.from(msg.data.payload.body.data, "base64").toString(
          "utf-8"
        );
      }

      // Extract sender name and email
      const fromValue = fromHeader?.value || "";
      const emailMatch = fromValue.match(/<(.+?)>/);
      const senderEmail = emailMatch ? emailMatch[1] : fromValue;
      const senderName = emailMatch
        ? fromValue.substring(0, fromValue.indexOf("<")).trim().replace(/"/g, "")
        : senderEmail;

      return {
        id: message.id,
        from: senderEmail,
        senderName: senderName,
        subject: subjectHeader?.value || "(No Subject)",
        date: dateHeader?.value || "",
        snippet: msg.data.snippet || "",
        body: body.substring(0, 1000), // Limit body length
      };
    });

    const emails = await Promise.all(emailPromises);

    return NextResponse.json({ emails });
  } catch (error: any) {
    console.error("Error fetching emails:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch emails" },
      { status: 500 }
    );
  }
}
