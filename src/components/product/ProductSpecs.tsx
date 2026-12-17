import type { ComponentType, SVGProps } from "react";
import {
  BatteryIcon,
  CpuIcon,
  GpuIcon,
  LaptopIcon,
  MonitorIcon,
  PortsIcon,
} from "@/components/icons";
import {
  buildSpecGroups,
  parsePortLines,
  type SpecGroup,
} from "@/lib/product-content";
import type { Product } from "@/lib/types";

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

function CardHeader({ icon: Icon, title }: { icon: Icon; title: string }) {
  return (
    <div className="flex items-center gap-2.5 border-b border-line bg-[#F4F8F5] px-3.5 py-2.5 sm:px-4">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-green shadow-sm ring-1 ring-green/10">
        <Icon className="h-[15px] w-[15px]" />
      </span>
      <h3 className="text-[14px] font-bold text-green-d">{title}</h3>
    </div>
  );
}

function SpecTableCard({
  group,
  icon,
  className = "",
}: {
  group: SpecGroup;
  icon: Icon;
  className?: string;
}) {
  return (
    <div
      className={[
        "flex flex-col overflow-hidden rounded-xl border border-line bg-white shadow-[0_1px_2px_rgba(16,24,20,.03)]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <CardHeader icon={icon} title={group.group} />
      <dl className="flex flex-1 flex-col divide-y divide-line text-[13.5px]">
        {group.rows.map(([label, value]) => (
          <div
            key={label}
            className="flex grow flex-col gap-0.5 px-3.5 py-2.5 sm:grid sm:grid-cols-[126px_1fr] sm:gap-0 sm:p-0"
          >
            <dt className="text-[12px] font-medium text-ink-2 sm:border-r sm:border-line/80 sm:bg-[#FAFBF9] sm:px-3.5 sm:py-3 sm:text-[13px]">
              {label}
            </dt>
            <dd className="min-w-0 whitespace-pre-line break-words font-medium leading-relaxed text-ink sm:px-3.5 sm:py-3">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function SpecStatCard({ group, icon }: { group: SpecGroup; icon: Icon }) {
  const cols =
    group.rows.length === 2
      ? "grid-cols-1 sm:grid-cols-2"
      : group.rows.length === 3
        ? "grid-cols-1 sm:grid-cols-3"
        : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4";

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-white shadow-[0_1px_2px_rgba(16,24,20,.03)]">
      <CardHeader icon={icon} title={group.group} />
      <dl className={`grid gap-px bg-line ${cols}`}>
        {group.rows.map(([label, value]) => (
          <div key={label} className="bg-white px-3.5 py-2.5 sm:px-4 sm:py-3.5">
            <dt className="text-[12px] font-medium text-ink-2">{label}</dt>
            <dd className="mt-0.5 text-[13.5px] font-semibold leading-snug text-ink sm:mt-1">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function SpecPortsCard({ title, lines }: { title: string; lines: string[] }) {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-white shadow-[0_1px_2px_rgba(16,24,20,.03)]">
      <CardHeader icon={PortsIcon} title={title} />
      {lines.length >= 2 ? (
        <ul className="grid grid-cols-1 gap-2 p-3 sm:p-4 md:grid-cols-2 md:gap-2.5">
          {lines.map((line, i) => (
            <li
              key={`${i}-${line}`}
              className="flex items-start gap-2.5 rounded-lg border border-line/80 bg-[#FAFBF9] px-3 py-2 text-[13px] font-medium leading-snug text-ink sm:text-[13.5px]"
            >
              <span className="mt-[6px] h-1.5 w-1.5 shrink-0 rounded-full bg-green sm:mt-[7px]" />
              <span>{line}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-3.5 py-3 text-[13.5px] font-medium leading-relaxed text-ink sm:px-4 sm:py-3.5">
          {lines[0]}
        </p>
      )}
    </div>
  );
}

export function ProductSpecs({ product }: { product: Product }) {
  const specGroups = buildSpecGroups(product);
  if (specGroups.length === 0) return null;

  const performance = specGroups.find((g) => g.id === "performance");
  const display = specGroups.find((g) => g.id === "display");
  const design = specGroups.find((g) => g.id === "design");
  const portsGroup = specGroups.find((g) => g.id === "ports");
  const portLines = parsePortLines(product.ports);

  const displayIcon: Icon = product.screen?.trim() ? MonitorIcon : GpuIcon;
  const designIcon: Icon =
    product.battery?.trim() &&
    !product.weight?.trim() &&
    !product.color?.trim()
      ? BatteryIcon
      : LaptopIcon;

  // Máy ít thông số (không có cổng kết nối, nhóm hiển thị ≤ 2 dòng và nhóm
  // thiết kế/OS chỉ 1 dòng): xếp gọn bên cột phải cho 2 cột cân bằng chiều cao.
  const stackRight = Boolean(
    portLines.length === 0 &&
      performance &&
      display &&
      design &&
      display.rows.length <= 2 &&
      design.rows.length === 1,
  );

  const topGroups: { group: SpecGroup; icon: Icon }[] = [];
  if (performance) topGroups.push({ group: performance, icon: CpuIcon });
  if (display) topGroups.push({ group: display, icon: displayIcon });

  return (
    <section
      id="thong-so"
      className="mt-6 scroll-mt-20 rounded-2xl border border-line bg-white p-4 sm:p-6 lg:p-8"
    >
      <div className="flex flex-wrap items-center gap-2.5 border-b border-line pb-3.5 sm:pb-4">
        <span className="h-5 w-1.5 rounded-full bg-green" />
        <h2 className="text-[18px] font-bold text-ink sm:text-[20px]">
          Thông số kỹ thuật
        </h2>
      </div>

      <div className="mt-4 flex flex-col gap-3.5 sm:mt-5 sm:gap-4">
        {stackRight && performance && display && design ? (
          <div className="grid grid-cols-1 gap-3.5 sm:gap-4 lg:grid-cols-2">
            <SpecTableCard group={performance} icon={CpuIcon} />
            <div className="flex flex-col gap-3.5 sm:gap-4">
              <SpecTableCard group={display} icon={displayIcon} />
              <SpecTableCard
                group={design}
                icon={designIcon}
                className="flex-1"
              />
            </div>
          </div>
        ) : (
          <>
            {topGroups.length > 0 && (
              <div
                className={`grid grid-cols-1 gap-3.5 sm:gap-4 ${
                  topGroups.length > 1 ? "lg:grid-cols-2" : ""
                }`}
              >
                {topGroups.map(({ group, icon }) => (
                  <SpecTableCard key={group.id} group={group} icon={icon} />
                ))}
              </div>
            )}

            {design &&
              (design.rows.length === 1 ? (
                <SpecTableCard group={design} icon={designIcon} />
              ) : (
                <SpecStatCard group={design} icon={designIcon} />
              ))}

            {portsGroup && portLines.length > 0 && (
              <SpecPortsCard title={portsGroup.group} lines={portLines} />
            )}
          </>
        )}
      </div>
    </section>
  );
}
