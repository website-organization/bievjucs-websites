import { useId, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import nameLabel from "../../source-texts/page-2/text-26";
import phoneLabel from "../../source-texts/page-2/text-27";
import dateLabel from "../../source-texts/page-2/text-28";
import "./appointment.css";

const action = "https://kunden.bievjucs-websites.de/api/website/contact?key=5cc1e62e88f5e01b24c6d1edf87b13a0f7e79f79d6c178098ecaeb9e7da7c462";
const recipient = "mfellberg1963@aol.com";

export function AppointmentForm() {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState("");
  const [failed, setFailed] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    const fieldValue = (name: string) => {
      const value = values.get(name);
      return typeof value === "string" ? value.trim() : "";
    };
    const fields = [
      { label: nameLabel, value: fieldValue("name") },
      { label: phoneLabel, value: fieldValue("tel") },
      { label: dateLabel, value: fieldValue("termin") },
    ];
    if (fields.some((field) => !field.value)) {
      setFailed(true);
      setResult("Bitte füllen Sie Name, Telefon und Terminwunsch aus.");
      return;
    }
    setBusy(true);
    setResult("");
    try {
      const response = await fetch(action, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "omit",
        body: JSON.stringify({ recipient, fields }),
      });
      if (response.status !== 204) throw new Error("Anfrage nicht angenommen");
      setFailed(false);
      setResult("Ihre Anfrage wurde angenommen. Ihr Termin wird anschließend persönlich bestätigt.");
      form.reset();
    } catch {
      setFailed(true);
      setResult("Die Anfrage konnte nicht gesendet werden. Bitte versuchen Sie es erneut oder rufen Sie mich an.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="appointment-form" onSubmit={(event) => void submit(event)} aria-describedby={id + "-notice"}>
      <p id={id + "-notice"}>Teilen Sie mir Ihren Terminwunsch mit. Der Termin ist erst nach meiner Bestätigung verbindlich.</p>
      <p className="form-note">Alle drei Angaben sind erforderlich.</p>
      <label htmlFor={id + "-name"}>{nameLabel}</label>
      <input id={id + "-name"} name="name" autoComplete="name" required maxLength={150} />
      <label htmlFor={id + "-phone"}>{phoneLabel}</label>
      <input id={id + "-phone"} name="tel" type="tel" autoComplete="tel" required maxLength={80} />
      <label htmlFor={id + "-date"}>{dateLabel}</label>
      <input id={id + "-date"} name="termin" type="text" required maxLength={500} />
      <p className="form-note">
        Ihre Angaben werden zur Bearbeitung an Manuela Fellberg übermittelt. <Link to="/datenschutz.html">Datenschutz</Link>
      </p>
      <button type="submit" disabled={busy}>
        {busy ? "Anfrage wird gesendet …" : "Terminwunsch senden"}
      </button>
      <p className="form-result" role={failed ? "alert" : "status"} aria-live="polite">
        {result}
      </p>
    </form>
  );
}
