export default function Loader({ text = "Loading..." }) {
  return (
    <div className="loader">
      <div className="spinner" />
      <p>{text}</p>
    </div>
  );
}

export function InlineSpinner() {
  return <span className="inline-spinner" />;
}