import { useEffect, useRef, useImperativeHandle, forwardRef } from "react";
import * as AnkaReport from "ankareport";

type RendererOptions = Parameters<typeof AnkaReport.render>[0];
type ILayout = RendererOptions["layout"];

export interface AnkaRendererProps {
  layout: ILayout;
  data: any;
  className?: string;
  style?: React.CSSProperties;
}

export interface AnkaRendererHandle {
  exportToPdf: (filename: string) => Promise<void>;
  exportToXlsx: (filename: string) => Promise<void>;
}

export const AnkaRenderer = forwardRef<AnkaRendererHandle, AnkaRendererProps>(
  function AnkaRenderer({ layout, data, className, style }, ref) {
    const containerRef = useRef<HTMLDivElement>(null);
    const rendererRef = useRef<any>(null);

    useEffect(() => {
      const el = containerRef.current;
      if (!el) return;

      el.innerHTML = "";

      const renderer = AnkaReport.render({
        element: el,
        layout,
        data,
      });

      rendererRef.current = renderer;

      return () => {
        el.innerHTML = "";
        rendererRef.current = null;
      };
    }, [layout, data]);

    useImperativeHandle(ref, () => ({
      exportToPdf: (filename: string) => rendererRef.current?.exportToPdf(filename),
      exportToXlsx: (filename: string) => rendererRef.current?.exportToXlsx(filename),
    }), []);

    return (
      <div
        ref={containerRef}
        className={["ankareport-renderer-wrapper", className].filter(Boolean).join(" ")}
        style={{ width: "100%", ...style }}
      />
    );
  },
);
