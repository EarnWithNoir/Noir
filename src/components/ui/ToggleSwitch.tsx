import "../../styles/ToggleSwitch.css";

interface ToggleSwitchProps {
  enabled: boolean;
  onToggle: () => void;
}

export default function ToggleSwitch({ enabled, onToggle }: ToggleSwitchProps) {
  return (
    <button
      onClick={onToggle}
      className={`toggle-switch ${enabled ? "active" : ""}`}
    >
      <div className="toggle-slider" />
    </button>
  );
}
