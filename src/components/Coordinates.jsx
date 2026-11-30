// Shows saved GPS coordinates with their accuracy and capture time.
export default function Coordinates({ value }) {
  if (!value) return <p className="field-note">No coordinates attached.</p>

  return (
    <p className="coordinates">
      {value.latitude.toFixed(6)}, {value.longitude.toFixed(6)}
      <br />
      Accuracy: ±{Math.round(value.accuracy)} m · {new Date(value.capturedAt).toLocaleString()}
    </p>
  )
}
