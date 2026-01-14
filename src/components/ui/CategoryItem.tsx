import ToggleSwitch from "./ToggleSwitch";
import "../../styles/CategoryItem.css";

interface CategoryItemProps {
  icon: string;
  name: string;
  enabled: boolean;
  onToggle: () => void;
}

export default function CategoryItem({
  icon,
  name,
  enabled,
  onToggle,
}: CategoryItemProps) {
  return (
    <div className="category-item">
      <div className="category-content">
        <img src={icon} alt="" width={20} height={20} />
        <span className="category-name">{name}</span>
      </div>
      <ToggleSwitch enabled={enabled} onToggle={onToggle} />
    </div>
  );
}
