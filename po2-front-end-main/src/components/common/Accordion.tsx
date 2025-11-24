import { cn } from "@/lib/utils";
import { ChevronDownIcon } from "lucide-react";
import React, {
  type Dispatch,
  type SetStateAction,
  useRef,
  useEffect,
  useState,
  cloneElement,
  type ReactElement,
  useCallback,
} from "react";

type Props = {
  open: boolean;
  SetOpen: Dispatch<SetStateAction<boolean>>;
  title: string;
  icon?: React.ReactNode;
  chevronIcon?: ReactElement;
  children: React.ReactNode;
  titleClassName?: string;
  iconClassName?: string;
  chevronClassName?: string;
  contentClassName?: string;
  className?: string;
};

const Accordion = ({
  open,
  SetOpen,
  title,
  icon,
  chevronIcon,
  children,
  titleClassName = "",
  iconClassName = "",
  chevronClassName = "",
  contentClassName = "",
  className = "",
}: Props) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const innerContentRef = useRef<HTMLDivElement>(null);
  const [contentHeight, setContentHeight] = useState<number>(0);
  const resizeObserverRef = useRef<ResizeObserver | null>(null);

  // Optimized height measurement function
  const measureHeight = useCallback(() => {
    if (!innerContentRef.current) return;
    
    // Use getBoundingClientRect for more accurate measurements that account for zoom
    const rect = innerContentRef.current.getBoundingClientRect();
    const computedStyle = window.getComputedStyle(innerContentRef.current);
    
    // Include margins in the calculation
    const marginTop = parseFloat(computedStyle.marginTop);
    const marginBottom = parseFloat(computedStyle.marginBottom);
    
    const totalHeight = rect.height + marginTop + marginBottom;
    setContentHeight(Math.ceil(totalHeight));
  }, []);



  // Single useEffect for height management
  useEffect(() => {
    if (open && innerContentRef.current) {
      // Initial measurement
      measureHeight();
      
      // Set up ResizeObserver for dynamic content changes
      if (!resizeObserverRef.current) {
        resizeObserverRef.current = new ResizeObserver(() => {
          // Debounce the height measurement
          requestAnimationFrame(() => {
            measureHeight();
          });
        });
      }
      
      resizeObserverRef.current.observe(innerContentRef.current);
      
      // Also listen for window resize (zoom changes)
      const handleResize = () => {
        requestAnimationFrame(measureHeight);
      };
      
      window.addEventListener('resize', handleResize);
      
      return () => {
        window.removeEventListener('resize', handleResize);
        if (resizeObserverRef.current && innerContentRef.current) {
          resizeObserverRef.current.unobserve(innerContentRef.current);
        }
      };
    } else {
      setContentHeight(0);
      // Clean up observer when closed
      if (resizeObserverRef.current && innerContentRef.current) {
        resizeObserverRef.current.unobserve(innerContentRef.current);
      }
    }
  }, [open, children, measureHeight]);

  // Cleanup ResizeObserver on unmount
  useEffect(() => {
    return () => {
      if (resizeObserverRef.current) {
        resizeObserverRef.current.disconnect();
      }
    };
  }, []);

  const renderChevron = () => {
    if (chevronIcon) {
      return cloneElement(chevronIcon as ReactElement<any>, {
        className: cn(
          "transition-transform duration-300 ease-out",
          open ? "rotate-180" : "rotate-0",
          React.isValidElement(chevronIcon)
            ? (chevronIcon.props as { className?: string })?.className || ""
            : "",
          chevronClassName
        ),
      });
    }

    return (
      <ChevronDownIcon
        className={cn(
          "transition-transform duration-300 ease-out",
          open ? "rotate-180" : "rotate-0",
          chevronClassName
        )}
      />
    );
  };

  return (
    <div
      className={cn(
        "flex flex-col px-4 py-3 rounded-[4px] cursor-pointer transition-all duration-200 ease-out",
        className
      )}
    >
      {/* Header */}
      <div
        className="flex flex-row items-center justify-between"
        onClick={() => SetOpen(!open)}
      >
        <div className="flex flex-row items-center gap-x-2">
          {icon && (
            <div
              className={cn(
                "flex items-center justify-center w-[24px] h-[24px] rounded-full",
                iconClassName
              )}
            >
              {icon}
            </div>
          )}
          <span
            className={cn(
              "font-medium text-[14px] dm-subheading2",
              titleClassName
            )}
          >
            {title}
          </span>
        </div>
        {renderChevron()}
      </div>

      {/* Content */}
      <div
        ref={contentRef}
        className={cn(
          "overflow-hidden transition-all duration-300 ease-out",
          contentClassName
        )}
        style={{
          maxHeight: open ? `${contentHeight}px` : "0px",
          opacity: open ? 1 : 0,
          transform: `translateY(${open ? '0' : '-4px'})`,
        }}
      >
        <div 
          ref={innerContentRef} 
          className={cn(
            "transition-opacity duration-200",
            open ? "opacity-100" : "opacity-0"
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
};

export default Accordion;