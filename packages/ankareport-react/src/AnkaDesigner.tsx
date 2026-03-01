import { useEffect, useRef } from "react";
import * as AnkaReport from "ankareport";

type DesignerOptions = Parameters<typeof AnkaReport.designer>[0];
type ILayout = NonNullable<DesignerOptions["layout"]>;

export interface AnkaDesignerProps {
  layout?: ILayout;
  dataSource?: any[];
  onSave?: (layout: ILayout) => void;
  onChange?: (args: any) => void;
  onDataSourceChange?: (args: any) => void;
  className?: string;
  style?: React.CSSProperties;
}

export function AnkaDesigner({
  layout,
  dataSource,
  onSave,
  onChange,
  onDataSourceChange,
  className,
  style,
}: AnkaDesignerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const designerRef = useRef<any>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const designer = AnkaReport.designer({
      element: el,
      layout,
      dataSource,
      onSaveButtonClick: onSave,
    });

    if (onChange) {
      designer.addEventListener("change", onChange);
    }
    if (onDataSourceChange) {
      designer.addEventListener("dataSourceChange", onDataSourceChange);
    }

    designerRef.current = designer;

    return () => {
      el.innerHTML = "";
      designerRef.current = null;
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={["ankareport-designer-wrapper", className].filter(Boolean).join(" ")}
      style={{ width: "100%", height: "100%", ...style }}
    />
  );
}
