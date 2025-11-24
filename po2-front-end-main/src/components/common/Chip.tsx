import { cn } from "@/lib/utils";

type Props = {
  text: string;
  classname?: string;
  textClassname?: string;
  onClick?: () => void;
  onHover?: () => void;
  isDeletable?: boolean;
  onDelete?: () => void;
};

const Chip = (props: Props) => {
  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-full bg-gray-200 px-3 py-1 text-sm font-medium text-gray-700 hover:bg-gray-300",
        props.classname
      )}
      onClick={props.onClick}
      onMouseOver={props.onHover}
    >
      <span
        className={cn("flex items-center justify-center", props.textClassname)}
      >
        {props.text}
        {/* {props.isDeletable && <span onClick={props.onDelete}>x</span>} */}
      </span>
    </div>
  );
};

export default Chip;
