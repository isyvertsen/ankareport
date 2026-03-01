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

import * as AnkaReport from "ankareport";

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
