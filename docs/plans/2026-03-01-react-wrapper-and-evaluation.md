# AnkaReport React Wrapper & Alternative Evaluation

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Evaluate whether ankareport is worth investing in, then wrap it as React components if we proceed.

**Architecture:** Create a thin `ankareport-react` package with `<AnkaDesigner>` and `<AnkaRenderer>` components that use refs to mount the vanilla JS classes. Evaluate alternatives first to make an informed go/no-go decision.

**Tech Stack:** React 18+, TypeScript, ankareport (vanilla JS library)

---

## Part 1: Evaluation — Should We Continue With AnkaReport?

### Competitive Landscape Summary

| Tool | License | Free? | Designer | React | PDF | Excel | Stars | Active |
|------|---------|-------|----------|-------|-----|-------|-------|--------|
| **ankareport** | MIT | Yes | Yes | No (wrapper) | Yes | Yes | 52 | Low |
| **pdfme** | MIT | Yes | Yes | **Native** | Yes | No | 4,200 | High |
| **ReportBro** | AGPL | Conditional | Yes | No (wrapper) | Yes | Yes | 376 | Medium |
| **jsreport** | LGPL | <=5 templates | Yes (server) | No | Yes | Yes | 1,300 | High |
| **Bold Reports** | Commercial | Community* | Yes | **Native** | Yes | Yes | N/A | High |

### Key Findings

**ankareport strengths:**
- MIT license — no restrictions
- Both PDF and Excel export (client-side, no backend needed)
- Visual designer with data binding
- Small codebase (~5,800 LOC) — easy to understand and extend

**ankareport weaknesses:**
- 52 GitHub stars, very small community
- Beta status (0.1.0-beta.20), last commit Jan 2025
- No native React support
- Limited documentation
- No dispose/cleanup pattern
- 29 forks but no active forks with significant improvements

**Strongest alternative — pdfme:**
- 4,200 stars, MIT license, native React
- Active development (v5.5, Nov 2025)
- **Gap:** No Excel export

**Decision point for the user:**

| If you need... | Recommendation |
|----------------|----------------|
| PDF + Excel + MIT + visual designer | **ankareport** (only option) — invest in React wrapper |
| PDF-only + React-native + large community | **pdfme** — switch to it |
| PDF + Excel + willing to pay | **Bold Reports** (free community license for small teams) |
| PDF + Excel + open to AGPL/Python backend | **ReportBro** |

### Recommendation

**Proceed with ankareport React wrapper IF:**
- You need both PDF and Excel export
- You want MIT license with no restrictions
- You're willing to contribute to a small project
- The codebase is small enough to maintain/fork

**Switch to pdfme IF:**
- Excel export is not critical
- You want a mature, well-supported library with native React

---

## Part 2: React Wrapper Implementation Plan

> Only execute this part after the evaluation decision is made.

### Task 1: Set Up React Package Structure

**Files:**
- Create: `packages/ankareport-react/package.json`
- Create: `packages/ankareport-react/tsconfig.json`
- Create: `packages/ankareport-react/src/index.ts`

**Step 1: Create package.json**

```json
{
  "name": "ankareport-react",
  "version": "0.1.0",
  "description": "React components for AnkaReport",
  "main": "dist/index.cjs.js",
  "module": "dist/index.esm.js",
  "types": "dist/index.d.ts",
  "files": ["dist"],
  "scripts": {
    "build": "rollup -c",
    "test": "jest",
    "dev": "rollup -c -w"
  },
  "peerDependencies": {
    "react": ">=18.0.0",
    "react-dom": ">=18.0.0",
    "ankareport": ">=0.1.0-beta.19"
  },
  "devDependencies": {
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "ankareport": "^0.1.0-beta.20",
    "@types/react": "^18.3.0",
    "typescript": "^5.9.0",
    "rollup": "^4.52.0",
    "@rollup/plugin-typescript": "^12.1.0",
    "rollup-plugin-dts": "^6.1.0",
    "jest": "^29.7.0",
    "ts-jest": "^29.2.0",
    "@testing-library/react": "^16.0.0",
    "@testing-library/jest-dom": "^6.6.0"
  },
  "license": "MIT"
}
```

**Step 2: Create tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "lib": ["ES2020", "DOM"],
    "jsx": "react-jsx",
    "declaration": true,
    "strict": true,
    "moduleResolution": "node",
    "esModuleInterop": true,
    "outDir": "dist",
    "rootDir": "src",
    "skipLibCheck": true
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist", "**/*.test.ts", "**/*.test.tsx"]
}
```

**Step 3: Create index.ts barrel export**

```typescript
export { AnkaDesigner } from "./AnkaDesigner";
export { AnkaRenderer } from "./AnkaRenderer";
export type { AnkaDesignerProps } from "./AnkaDesigner";
export type { AnkaRendererProps } from "./AnkaRenderer";
```

**Step 4: Commit**

```bash
git add packages/ankareport-react/
git commit -m "feat(react): scaffold ankareport-react package"
```

---

### Task 2: Implement AnkaDesigner Component — Test First

**Files:**
- Create: `packages/ankareport-react/src/AnkaDesigner.tsx`
- Create: `packages/ankareport-react/src/AnkaDesigner.test.tsx`

**Step 1: Write the failing test**

```tsx
// AnkaDesigner.test.tsx
import { render, cleanup } from "@testing-library/react";
import { AnkaDesigner } from "./AnkaDesigner";

// Mock ankareport module
jest.mock("ankareport", () => ({
  designer: jest.fn(() => ({
    addEventListener: jest.fn(),
    loadLayout: jest.fn(),
    setDataSource: jest.fn(),
    toJSON: jest.fn(() => ({})),
  })),
}));

import AnkaReport from "ankareport";

afterEach(cleanup);

describe("AnkaDesigner", () => {
  it("renders a container div", () => {
    const { container } = render(<AnkaDesigner />);
    const designerEl = container.querySelector(".ankareport-designer-wrapper");
    expect(designerEl).toBeInTheDocument();
  });

  it("calls AnkaReport.designer with the container element", () => {
    render(<AnkaDesigner />);
    expect(AnkaReport.designer).toHaveBeenCalledWith(
      expect.objectContaining({
        element: expect.any(HTMLDivElement),
      }),
    );
  });

  it("passes layout prop to designer options", () => {
    const layout = { width: 800, headerSection: {}, contentSection: {}, footerSection: {} };
    render(<AnkaDesigner layout={layout as any} />);
    expect(AnkaReport.designer).toHaveBeenCalledWith(
      expect.objectContaining({ layout }),
    );
  });

  it("passes dataSource prop", () => {
    const dataSource = [{ name: "test", items: [] }];
    render(<AnkaDesigner dataSource={dataSource as any} />);
    expect(AnkaReport.designer).toHaveBeenCalledWith(
      expect.objectContaining({ dataSource }),
    );
  });

  it("calls onSave when save button is clicked", () => {
    const onSave = jest.fn();
    render(<AnkaDesigner onSave={onSave} />);
    expect(AnkaReport.designer).toHaveBeenCalledWith(
      expect.objectContaining({ onSaveButtonClick: onSave }),
    );
  });

  it("cleans up DOM on unmount", () => {
    const { unmount, container } = render(<AnkaDesigner />);
    const wrapper = container.querySelector(".ankareport-designer-wrapper") as HTMLDivElement;
    unmount();
    expect(wrapper.innerHTML).toBe("");
  });
});
```

**Step 2: Run test to verify it fails**

Run: `cd packages/ankareport-react && npx jest AnkaDesigner.test.tsx --no-cache`
Expected: FAIL — module `./AnkaDesigner` not found

**Step 3: Write minimal implementation**

```tsx
// AnkaDesigner.tsx
import { useEffect, useRef } from "react";
import AnkaReport from "ankareport";
import type { ILayout } from "ankareport";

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
```

**Step 4: Run test to verify it passes**

Run: `cd packages/ankareport-react && npx jest AnkaDesigner.test.tsx --no-cache`
Expected: PASS — all 6 tests green

**Step 5: Commit**

```bash
git add packages/ankareport-react/src/AnkaDesigner.*
git commit -m "feat(react): add AnkaDesigner component with tests"
```

---

### Task 3: Implement AnkaRenderer Component — Test First

**Files:**
- Create: `packages/ankareport-react/src/AnkaRenderer.tsx`
- Create: `packages/ankareport-react/src/AnkaRenderer.test.tsx`

**Step 1: Write the failing test**

```tsx
// AnkaRenderer.test.tsx
import { render, cleanup } from "@testing-library/react";
import { AnkaRenderer } from "./AnkaRenderer";

const mockExportToPdf = jest.fn();
const mockExportToXlsx = jest.fn();

jest.mock("ankareport", () => ({
  render: jest.fn(() => ({
    exportToPdf: mockExportToPdf,
    exportToXlsx: mockExportToXlsx,
  })),
}));

import AnkaReport from "ankareport";

afterEach(() => {
  cleanup();
  jest.clearAllMocks();
});

const minimalLayout = {
  width: 800,
  headerSection: { height: 50, binding: "", items: [] },
  contentSection: { height: 200, binding: "items", items: [] },
  footerSection: { height: 50, binding: "", items: [] },
};

const sampleData = { items: [{ name: "Test" }] };

describe("AnkaRenderer", () => {
  it("renders a container div", () => {
    const { container } = render(
      <AnkaRenderer layout={minimalLayout as any} data={sampleData} />,
    );
    const el = container.querySelector(".ankareport-renderer-wrapper");
    expect(el).toBeInTheDocument();
  });

  it("calls AnkaReport.render with layout and data", () => {
    render(<AnkaRenderer layout={minimalLayout as any} data={sampleData} />);
    expect(AnkaReport.render).toHaveBeenCalledWith(
      expect.objectContaining({
        element: expect.any(HTMLDivElement),
        layout: minimalLayout,
        data: sampleData,
      }),
    );
  });

  it("re-renders when data changes", () => {
    const { rerender } = render(
      <AnkaRenderer layout={minimalLayout as any} data={sampleData} />,
    );
    const newData = { items: [{ name: "Updated" }] };
    rerender(<AnkaRenderer layout={minimalLayout as any} data={newData} />);
    expect(AnkaReport.render).toHaveBeenCalledTimes(2);
  });

  it("exposes export methods via ref", () => {
    const ref = { current: null } as any;
    render(
      <AnkaRenderer ref={ref} layout={minimalLayout as any} data={sampleData} />,
    );
    expect(ref.current.exportToPdf).toBeDefined();
    expect(ref.current.exportToXlsx).toBeDefined();
  });

  it("cleans up DOM on unmount", () => {
    const { unmount, container } = render(
      <AnkaRenderer layout={minimalLayout as any} data={sampleData} />,
    );
    const wrapper = container.querySelector(".ankareport-renderer-wrapper") as HTMLDivElement;
    unmount();
    expect(wrapper.innerHTML).toBe("");
  });
});
```

**Step 2: Run test to verify it fails**

Run: `cd packages/ankareport-react && npx jest AnkaRenderer.test.tsx --no-cache`
Expected: FAIL — module `./AnkaRenderer` not found

**Step 3: Write minimal implementation**

```tsx
// AnkaRenderer.tsx
import { useEffect, useRef, useImperativeHandle, forwardRef } from "react";
import AnkaReport from "ankareport";
import type { ILayout } from "ankareport";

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
      if (!containerRef.current) return;

      containerRef.current.innerHTML = "";

      const renderer = AnkaReport.render({
        element: containerRef.current,
        layout,
        data,
      });

      rendererRef.current = renderer;

      return () => {
        if (containerRef.current) {
          containerRef.current.innerHTML = "";
        }
        rendererRef.current = null;
      };
    }, [layout, data]);

    useImperativeHandle(ref, () => ({
      exportToPdf: (filename: string) => rendererRef.current?.exportToPdf(filename),
      exportToXlsx: (filename: string) => rendererRef.current?.exportToXlsx(filename),
    }));

    return (
      <div
        ref={containerRef}
        className={`ankareport-renderer-wrapper ${className ?? ""}`}
        style={{ width: "100%", ...style }}
      />
    );
  },
);
```

**Step 4: Run test to verify it passes**

Run: `cd packages/ankareport-react && npx jest AnkaRenderer.test.tsx --no-cache`
Expected: PASS — all 5 tests green

**Step 5: Commit**

```bash
git add packages/ankareport-react/src/AnkaRenderer.*
git commit -m "feat(react): add AnkaRenderer component with tests"
```

---

### Task 4: Add CSS Import Helper and Build Config

**Files:**
- Create: `packages/ankareport-react/rollup.config.js`
- Modify: `packages/ankareport-react/src/index.ts`

**Step 1: Create rollup.config.js**

```javascript
import typescript from "@rollup/plugin-typescript";
import { dts } from "rollup-plugin-dts";

export default [
  {
    input: "src/index.ts",
    output: [
      { file: "dist/index.cjs.js", format: "cjs", sourcemap: true },
      { file: "dist/index.esm.js", format: "esm", sourcemap: true },
    ],
    plugins: [typescript()],
    external: ["react", "react-dom", "react/jsx-runtime", "ankareport"],
  },
  {
    input: "src/index.ts",
    output: { file: "dist/index.d.ts", format: "esm" },
    plugins: [dts()],
    external: ["react", "react-dom", "ankareport"],
  },
];
```

**Step 2: Build and verify**

Run: `cd packages/ankareport-react && npm run build`
Expected: dist/ contains index.cjs.js, index.esm.js, index.d.ts

**Step 3: Commit**

```bash
git add packages/ankareport-react/rollup.config.js packages/ankareport-react/dist/
git commit -m "build(react): add rollup config for ankareport-react"
```

---

### Task 5: Add Usage Example and Documentation

**Files:**
- Create: `packages/ankareport-react/README.md`

**Step 1: Write README**

```markdown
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
```

**Step 2: Commit**

```bash
git add packages/ankareport-react/README.md
git commit -m "docs(react): add README with usage examples"
```

---

## Summary

**Total tasks:** 5
**Estimated commits:** 5
**Key decisions needed before starting:**
1. Go/no-go on ankareport vs switching to pdfme or another tool
2. If proceeding: monorepo (packages/) or separate repo for react wrapper?
