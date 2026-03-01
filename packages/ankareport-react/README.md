# ankareport-react

React components for [AnkaReport](https://github.com/ankareport/ankareport).

## Install

```bash
npm install ankareport ankareport-react
```

## Usage

### Designer

```tsx
import { AnkaDesigner } from "ankareport-react";
import "ankareport/dist/ankareport.css";

function ReportDesigner() {
  return (
    <AnkaDesigner
      layout={savedLayout}
      dataSource={dataSource}
      onSave={(layout) => console.log("Saved:", layout)}
      onChange={(args) => console.log("Changed:", args)}
      style={{ height: "600px" }}
    />
  );
}
```

### Renderer with Export

```tsx
import { useRef } from "react";
import { AnkaRenderer, AnkaRendererHandle } from "ankareport-react";
import "ankareport/dist/ankareport.css";

function ReportViewer() {
  const rendererRef = useRef<AnkaRendererHandle>(null);

  return (
    <div>
      <button onClick={() => rendererRef.current?.exportToPdf("report.pdf")}>
        Export PDF
      </button>
      <button onClick={() => rendererRef.current?.exportToXlsx("report.xlsx")}>
        Export Excel
      </button>
      <AnkaRenderer ref={rendererRef} layout={layout} data={data} />
    </div>
  );
}
```
