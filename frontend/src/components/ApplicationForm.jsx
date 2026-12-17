
import { useEffect, useId, useRef, useState } from "react";

export const STATUSES = [
  "Applied",
  "Interview Scheduled",
  "Selected",
  "Rejected",
];

// Preserve date-only strings without timezone conversion
const toInputDate = (date) => {
  if (!date) return "";

  const value = String(date);

  if (/^\d{4}-\d{2}-\d{2}/.test(value)) {
    return value.slice(0, 10);
  }

  return "";
};

// Strictly validate YYYY-MM-DD calendar dates
const isValidDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);

  const date = new Date(year, month - 1, day);

  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
};

const todayDate = () => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export default function ApplicationForm({
  initial,
  onSave,
  onCancel,
}) {
  const titleId = useId();
  const companyInputRef = useRef(null);

  const [form, setForm] = useState({
    company: initial?.company || "",
    role: initial?.role || "",
    location: initial?.location || "",
    jobLink: initial?.jobLink || "",
    status: initial?.status || "Applied",
    appliedDate:
      toInputDate(initial?.appliedDate) || todayDate(),
    interviewDate: toInputDate(initial?.interviewDate),
    notes: initial?.notes || "",
  });

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Focus the first field when the form opens
  useEffect(() => {
    companyInputRef.current?.focus();
  }, []);

  // Support Escape key
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape" && !saving) {
        onCancel();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onCancel, saving]);

  const set = (key) => (event) => {
    setForm((previous) => ({
      ...previous,
      [key]: event.target.value,
    }));

    setError("");
  };

  function validate() {
    if (!form.company.trim()) {
      return "Please enter the company name.";
    }

    if (!form.role.trim()) {
      return "Please enter the job role.";
    }

    if (form.company.trim().length > 100) {
      return "Company name must be 100 characters or fewer.";
    }

    if (form.role.trim().length > 100) {
      return "Job role must be 100 characters or fewer.";
    }

    if (form.location.trim().length > 100) {
      return "Location must be 100 characters or fewer.";
    }

    if (form.notes.length > 1000) {
      return "Notes must be 1000 characters or fewer.";
    }

    if (!form.appliedDate) {
      return "Please select the application date.";
    }

    if (!isValidDate(form.appliedDate)) {
      return "Please enter a valid application date.";
    }

    if (form.appliedDate > todayDate()) {
      return "Application date cannot be in the future.";
    }

    if (form.interviewDate) {
      if (!isValidDate(form.interviewDate)) {
        return "Please enter a valid interview date.";
      }

      if (form.interviewDate < form.appliedDate) {
        return "Interview date cannot be before the application date.";
      }
    }

    if (
      form.status === "Interview Scheduled" &&
      !form.interviewDate
    ) {
      return "Please select an interview date for a scheduled interview.";
    }

    if (form.jobLink.trim()) {
      try {
        const url = new URL(form.jobLink.trim());

        if (!["http:", "https:"].includes(url.protocol)) {
          return "Job link must start with http:// or https://.";
        }
      } catch {
        return "Please enter a valid job posting URL.";
      }
    }

    if (!STATUSES.includes(form.status)) {
      return "Please select a valid application status.";
    }

    return "";
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (saving) return;

    const validationError = validate();

    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);
    setError("");

    try {
      await onSave({
        ...form,
        company: form.company.trim(),
        role: form.role.trim(),
        location: form.location.trim(),
        jobLink: form.jobLink.trim(),
        notes: form.notes.trim(),
        interviewDate: form.interviewDate || null,
      });
    } catch (err) {
      setError(
        err.message || "Unable to save application. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="overlay"
      onClick={() => {
        if (!saving) onCancel();
      }}
    >
      <form
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(event) => event.stopPropagation()}
        onSubmit={handleSubmit}
        noValidate
      >
        <h2 id={titleId}>
          {initial ? "Edit application" : "Add application"}
        </h2>

        <fieldset
          disabled={saving}
          style={{
            border: "none",
            padding: 0,
            margin: 0,
            minWidth: 0,
          }}
        >
          <div className="grid">
            <label>
              Company *
              <input
                ref={companyInputRef}
                value={form.company}
                onChange={set("company")}
                placeholder="Company name"
                maxLength={100}
                required
              />
            </label>

            <label>
              Role *
              <input
                value={form.role}
                onChange={set("role")}
                placeholder="Software Developer"
                maxLength={100}
                required
              />
            </label>

            <label>
              Location
              <input
                value={form.location}
                onChange={set("location")}
                placeholder="Hyderabad, Remote..."
                maxLength={100}
              />
            </label>

            <label>
              Status
              <select value={form.status} onChange={set("status")}>
                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Applied on *
              <input
                type="date"
                value={form.appliedDate}
                onChange={set("appliedDate")}
                required
              />
            </label>

            <label>
              Interview date
              <input
                type="date"
                value={form.interviewDate}
                onChange={set("interviewDate")}
              />
            </label>
          </div>

          <label>
            Job link
            <input
              type="url"
              value={form.jobLink}
              onChange={set("jobLink")}
              placeholder="https://example.com/job"
            />
          </label>

          <label>
            Notes
            <textarea
              rows="3"
              value={form.notes}
              onChange={set("notes")}
              placeholder="Add any important details..."
              maxLength={1000}
            />
            <small>{form.notes.length}/1000 characters</small>
          </label>
        </fieldset>

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}

        <div className="actions">
          <button
            type="button"
            className="ghost"
            onClick={onCancel}
            disabled={saving}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="primary"
            disabled={saving}
          >
            {saving ? "Saving..." : "Save application"}
          </button>
        </div>
      </form>
    </div>
  );
}
