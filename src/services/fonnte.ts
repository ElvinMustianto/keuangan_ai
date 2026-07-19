const FONNTE_API_URL = "https://api.fonnte.com/send";

export async function sendWhatsAppMessage(
  phoneNumber: string,
  message: string
): Promise<boolean> {
  const token = process.env.FONNTE_API_TOKEN;

  if (!token) {
    console.error("Fonnte API token not configured");
    return false;
  }

  const formattedNumber = phoneNumber.replace(/[^0-9]/g, "");

  try {
    const response = await fetch(FONNTE_API_URL, {
      method: "POST",
      headers: {
        Authorization: token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        target: formattedNumber,
        message,
      }),
    });

    const data = await response.json();
    return data.status === true;
  } catch (error) {
    console.error("Fonnte send error:", error);
    return false;
  }
}
