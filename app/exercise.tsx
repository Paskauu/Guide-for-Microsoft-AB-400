"use client";
import { useState } from "react";
import { validatePayload } from "../lib/learning";
const solution =
  '{\n  "title": "Laptop for procurement",\n  "total": 1250,\n  "supplierCode": "SUP-208"\n}';
export default function Exercise() {
  const [code, setCode] = useState(
      '{\n  "title": "Laptop for procurement",\n  "total": "1250",\n  "supplierCode": "SUP-208"\n}',
    ),
    [result, setResult] = useState<ReturnType<typeof validatePayload> | null>(
      null,
    ),
    [hint, setHint] = useState(0),
    [show, setShow] = useState(false);
  const hints = [
    "Check the type of each value. A JSON property name is a string, and its value can have a different type.",
    "Check how the example writes total. Double quotes turn digits into a string.",
  ];
  return (
    <div className="exercise">
      <div className="section-heading">
        <div>
          <p className="eyebrow">GUIDED EXERCISE · M03</p>
          <h2>Repair a request body</h2>
        </div>
        <span className="badge">Prepared contract</span>
      </div>
      <p>
        Enter exactly three properties. Use a non-empty string for{" "}
        <code>title</code>, a number of zero or greater for <code>total</code>,
        and <code>SUP-</code> followed by at least three digits for{" "}
        <code>supplierCode</code>.
      </p>
      <label htmlFor="payload">JSON request body</label>
      <textarea
        id="payload"
        spellCheck={false}
        value={code}
        onChange={(e) => {
          setCode(e.target.value);
          setResult(null);
        }}
        rows={8}
      />
      <div className="button-row">
        <button
          className="button primary"
          onClick={() => setResult(validatePayload(code))}
        >
          Validate payload
        </button>
        <button
          className="button"
          disabled={hint >= hints.length}
          onClick={() => setHint(hint + 1)}
        >
          Next hint ({hint}/{hints.length})
        </button>
        <button className="text-button" onClick={() => setShow(!show)}>
          {show ? "Hide solution" : "Show full solution"}
        </button>
      </div>
      {hints.slice(0, hint).map((h, i) => (
        <p className="callout" key={i}>
          <strong>Hint {i + 1}.</strong> {h}
        </p>
      ))}
      {result && (
        <div
          className={result.valid ? "feedback correct" : "feedback incorrect"}
          role="status"
        >
          <strong>
            {result.valid
              ? "The JSON and all three fields are valid for this exercise."
              : "Check the fields listed below."}
          </strong>
          {result.issues.map((i, n) => (
            <p key={n}>
              <b>
                {i.line
                  ? `Line ${i.line}${i.column ? `, column ${i.column}` : ""} · `
                  : ""}
                {i.path}
              </b>{" "}
              {i.message}
            </p>
          ))}
        </div>
      )}
      {show && (
        <div className="solution">
          <pre>
            <code>{solution}</code>
          </pre>
          <p>
            Write <code>total</code> without quotes so the JSON parser reads it
            as a number. Keep quotes around the other two values. Use commas
            between properties and omit the comma after the last one.
          </p>
        </div>
      )}
      <p className="caption">
        The exercise parses the JSON locally and checks the three fields against
        the fictional API's rules. Verify a real API against its own contract.
      </p>
    </div>
  );
}
