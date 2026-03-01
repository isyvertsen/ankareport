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

import * as AnkaReport from "ankareport";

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
