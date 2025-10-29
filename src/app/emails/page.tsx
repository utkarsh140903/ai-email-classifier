"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Mail, LogOut, Loader2 } from "lucide-react";

interface Email {
  id: string;
  from: string;
  senderName: string;
  subject: string;
  date: string;
  snippet: string;
  body: string;
  category?: string;
}

export default function EmailsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [emails, setEmails] = useState<Email[]>([]);
  const [loading, setLoading] = useState(false);
  const [classifying, setClassifying] = useState(false);
  const [emailCount, setEmailCount] = useState(15);
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/");
    }
  }, [status, router]);

  useEffect(() => {
    // Load emails from localStorage
    const savedEmails = localStorage.getItem("emails");
    if (savedEmails) {
      setEmails(JSON.parse(savedEmails));
    }
  }, []);

  const fetchEmails = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/emails/fetch?count=${emailCount}`);
      const data = await response.json();

      if (response.ok) {
        setEmails(data.emails);
        localStorage.setItem("emails", JSON.stringify(data.emails));
      } else {
        alert(`Error: ${data.error}`);
      }
    } catch (error) {
      alert("Failed to fetch emails");
    } finally {
      setLoading(false);
    }
  };

  const classifyEmails = async () => {
    const openaiKey = localStorage.getItem("openai_key");
    if (!openaiKey) {
      alert("Please set your OpenAI API key first");
      router.push("/");
      return;
    }

    if (emails.length === 0) {
      alert("Please fetch emails first");
      return;
    }

    try {
      setClassifying(true);
      const response = await fetch("/api/emails/classify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          emails,
          apiKey: openaiKey,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        const classifiedEmails = emails.map((email) => {
          const classification = data.classifications.find(
            (c: any) => c.id === email.id
          );
          return {
            ...email,
            category: classification?.category || "General",
          };
        });
        setEmails(classifiedEmails);
        localStorage.setItem("emails", JSON.stringify(classifiedEmails));
      } else {
        alert(`Error: ${data.error}`);
      }
    } catch (error) {
      alert("Failed to classify emails");
    } finally {
      setClassifying(false);
    }
  };

  const getCategoryColor = (category?: string) => {
    switch (category) {
      case "Important":
        return "text-green-600";
      case "Marketing":
        return "text-orange-500";
      case "Spam":
        return "text-red-600";
      case "Promotions":
        return "text-purple-600";
      case "Social":
        return "text-blue-600";
      default:
        return "text-gray-600";
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("emails");
    localStorage.removeItem("openai_key");
    signOut({ callbackUrl: "/" });
  };

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Mail className="w-6 h-6" />
              <h1 className="text-xl font-semibold">checkEmails.com/emails</h1>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <span>Login/Logout</span>
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Panel - Email List */}
          <div className="lg:col-span-1 space-y-4">
            {/* User Info */}
            <div className="bg-white rounded-lg shadow-sm p-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                  <span className="text-xl">
                    {session?.user?.name?.[0] || "U"}
                  </span>
                </div>
                <div>
                  <p className="font-semibold">
                    {session?.user?.name || "User"}
                  </p>
                  <p className="text-sm text-gray-600">
                    {session?.user?.email}
                  </p>
                </div>
              </div>
            </div>

            {/* Controls */}
            <div className="bg-white rounded-lg shadow-sm p-4 space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select dropdown for choosing how many emails we want to
                  classify
                </label>
                <select
                  value={emailCount}
                  onChange={(e) => setEmailCount(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={15}>15</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                </select>
              </div>
              <button
                onClick={classifyEmails}
                disabled={classifying || emails.length === 0}
                className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {classifying ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Classifying...
                  </>
                ) : (
                  "Classify"
                )}
              </button>
            </div>

            {/* Email List */}
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
              {emails.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  <p>No emails loaded</p>
                  <button
                    onClick={fetchEmails}
                    disabled={loading}
                    className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400"
                  >
                    {loading ? "Loading..." : "Fetch Emails"}
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-gray-200">
                  {emails.map((email) => (
                    <div
                      key={email.id}
                      onClick={() => setSelectedEmail(email)}
                      className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors ${
                        selectedEmail?.id === email.id ? "bg-blue-50" : ""
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm truncate">
                            {email.senderName}
                          </p>
                          <p className="text-xs text-gray-600 truncate">
                            {email.from}
                          </p>
                        </div>
                        {email.category && (
                          <span
                            className={`text-xs font-semibold ${getCategoryColor(
                              email.category
                            )}`}
                          >
                            {email.category}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-800 mt-1 truncate">
                        {email.subject}
                      </p>
                      <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                        {email.snippet}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Panel - Email Detail */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm p-6">
              {selectedEmail ? (
                <div>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h2 className="text-xl font-semibold mb-2">
                        {selectedEmail.senderName}
                      </h2>
                      <p className="text-sm text-gray-600">
                        {selectedEmail.from}
                      </p>
                    </div>
                    {selectedEmail.category && (
                      <span
                        className={`text-lg font-semibold ${getCategoryColor(
                          selectedEmail.category
                        )}`}
                      >
                        {selectedEmail.category}
                      </span>
                    )}
                  </div>
                  <div className="border-t border-gray-200 pt-4">
                    <p className="text-lg font-medium mb-4">
                      {selectedEmail.subject}
                    </p>
                    <div className="prose max-w-none">
                      <p className="text-gray-700 whitespace-pre-wrap">
                        {selectedEmail.body || selectedEmail.snippet}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center text-gray-500 py-12">
                  <Mail className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                  <p>Select an email to view details</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
