import { useEffect, useRef } from "react";
import AnkaReport from "ankareport";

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
    if (!containerRef.current) return;

    const designer = AnkaReport.designer({
      element: containerRef.current,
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
      if (containerRef.current) {
        containerRef.current.innerHTML = "";
      }
      designerRef.current = null;
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`ankareport-designer-wrapper ${className ?? ""}`}
      style={{ width: "100%", height: "100%", ...style }}
    />
  );
}
