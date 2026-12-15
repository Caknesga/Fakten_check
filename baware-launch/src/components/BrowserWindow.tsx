import type { ReactNode } from "react";
import { Interactive } from "remotion";
import { browserLayout } from "../motion";
import { BrandIcon } from "./Brand";

export const BrowserWindow = ({
  tabTitle,
  address,
  toolbarRated,
  panelOpen,
  reportTab,
  children,
  overlay,
}: {
  tabTitle: string;
  address: string;
  toolbarRated: boolean;
  panelOpen: boolean;
  reportTab: boolean;
  children: ReactNode;
  overlay?: ReactNode;
}) => (
  <Interactive.Div
    name="Floating browser"
    className="browser"
    style={{ width: browserLayout.width, height: browserLayout.height }}
  >
    <div className="browser-chrome">
      <div className="browser-tabstrip">
        <div className="window-controls" aria-hidden>
          <span />
          <span />
          <span />
        </div>
        <div className="browser-tab" data-active={!reportTab}>
          {tabTitle}
          <span className="tab-close" aria-hidden>
            ×
          </span>
        </div>
        {reportTab && (
          <div className="browser-tab" data-active>
            <BrandIcon size={20} sourceSize={32} />
            Worth a second look | BAware
            <span className="tab-close" aria-hidden>
              ×
            </span>
          </div>
        )}
        <span className="new-tab" aria-hidden>
          +
        </span>
      </div>
      <div className="browser-toolbar">
        <div className="browser-navigation" aria-hidden>
          <span>←</span>
          <span>→</span>
          <span>↻</span>
        </div>
        <div className="browser-address">
          <span className="address-controls" aria-hidden>
            <i />
            <i />
          </span>
          {address}
          <span className="address-star" aria-hidden>
            ☆
          </span>
        </div>
        <div
          className="toolbar-extension"
          aria-label="BAware extension"
          style={{
            left: browserLayout.toolbarButton.x,
            top: browserLayout.toolbarButton.y,
            backgroundColor: panelOpen ? "#a8c7ff14" : undefined,
          }}
        >
          {toolbarRated ? (
            <div className="toolbar-rated-icon" aria-label="BAware · Yellow">
              <i />
              <i />
              <i />
            </div>
          ) : (
            <BrandIcon size={32} sourceSize={32} />
          )}
        </div>
        <span className="browser-profile" aria-hidden />
        <span className="browser-menu" aria-hidden>
          ⋮
        </span>
      </div>
    </div>
    {children}
    {overlay}
  </Interactive.Div>
);
