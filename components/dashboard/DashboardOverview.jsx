"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import {
  Users,
  Building2,
  Package,
  ChevronLeft,
  Plus,
} from "lucide-react";

import { Skeleton } from "@/components/ui/Skeleton";

/*
 * هر کارت: تعداد + کلیک روی کارت = رفتن به لیست آن بخش
 *          دکمهٔ پایین کارت = افزودن مورد جدید
 */
const tiles = [
  {
    key: "drivers",
    label: "تعداد رانندگان",
    description: "رانندگان ثبت‌شده در سیستم",
    icon: Users,
    type: "blue",
    href: "/drivers",
    addHref: "/drivers/add",
    addLabel: "افزودن راننده",
    url: "/api/drivers?page=1&limit=1",
    pick: (data) => data.pagination?.total,
  },
  {
    key: "companies",
    label: "تعداد شرکت‌ها",
    description: "شرکت‌های طرف قرارداد",
    icon: Building2,
    type: "purple",
    href: "/companies",
    addHref: "/companies/add",
    addLabel: "افزودن شرکت",
    url: "/api/companies?page=1&limit=1",
    pick: (data) => data.totalCompanies ?? data.pagination?.total,
  },
  {
    key: "loads",
    label: "تعداد بارها",
    description: "بارهای ثبت‌شده",
    icon: Package,
    type: "orange",
    href: "/loads",
    addHref: "/loads/add",
    addLabel: "افزودن بار",
    url: "/api/loads?page=1&limit=1",
    pick: (data) => data.pagination?.total,
  },
];

// رویدادهایی که بقیهٔ صفحه‌ها هنگام تغییر داده می‌فرستند
const refreshEvents = [
  "tms-sync-updated",
  "drivers-data-updated",
  "companies-data-updated",
  "loads-data-updated",
];

async function fetchTotal(tile) {
  const response = await fetch(tile.url, { cache: "no-store" });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  const data = await response.json();
  const total = Number(tile.pick(data));

  if (!Number.isFinite(total)) {
    throw new Error("Unexpected response");
  }

  return total;
}

export default function DashboardOverview() {
  // undefined = هنوز نیامده، null = خطا، عدد = تعداد
  const [counts, setCounts] = useState({});

  const mounted = useRef(true);

  const loadCounts = useCallback(async () => {
    const results = await Promise.allSettled(
      tiles.map((tile) => fetchTotal(tile))
    );

    if (!mounted.current) return;

    setCounts((previous) => {
      const next = { ...previous };

      results.forEach((result, index) => {
        const key = tiles[index].key;

        if (result.status === "fulfilled") {
          next[key] = result.value;
        } else if (!(key in next)) {
          // خطا: اگر عدد قبلی داریم نگه می‌داریم
          next[key] = null;
        }
      });

      return next;
    });
  }, []);

  useEffect(() => {
    mounted.current = true;

    let debounceTimer;

    // چند رویداد پشت‌سرهم = یک درخواست
    function refreshSoon() {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(loadCounts, 400);
    }

    // بعد از خواب لپ‌تاپ یا برگشتن به تب
    function handleVisibility() {
      if (document.visibilityState === "visible") {
        loadCounts();
      }
    }

    loadCounts();

    refreshEvents.forEach((name) =>
      window.addEventListener(name, refreshSoon)
    );

    document.addEventListener(
      "visibilitychange",
      handleVisibility
    );

    // پشتیبان کند؛ تغییرات اصلی با رویدادها می‌آیند
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        loadCounts();
      }
    }, 60000);

    return () => {
      mounted.current = false;

      clearTimeout(debounceTimer);
      clearInterval(interval);

      refreshEvents.forEach((name) =>
        window.removeEventListener(name, refreshSoon)
      );

      document.removeEventListener(
        "visibilitychange",
        handleVisibility
      );
    };
  }, [loadCounts]);

  return (
    <section className="dash-section">
      <div className="dash-section-head">
        <h2>صفحات</h2>

        <p>
          تعداد هر بخش را ببینید. با کلیک روی کارت وارد لیست آن
          می‌شوید و با دکمهٔ پایین کارت مورد جدید اضافه می‌کنید.
        </p>
      </div>

      <div className="dash-overview-wrap">
        <div className="dash-overview">
          {tiles.map((tile) => {
            const Icon = tile.icon;
            const count = counts[tile.key];

            let value;

            if (count === undefined) {
              value = <Skeleton width={64} height={32} radius={8} />;
            } else if (count === null) {
              value = "—";
            } else {
              value = count.toLocaleString("fa-IR");
            }

            return (
              <div
                className="dash-tile"
                data-type={tile.type}
                key={tile.key}
              >
                <Link href={tile.href} className="dash-tile-main">
                  <div className="dash-tile-icon">
                    <Icon size={28} />
                  </div>

                  <div className="dash-tile-body">
                    <span>{tile.label}</span>

                    <strong>{value}</strong>

                    <small>{tile.description}</small>
                  </div>

                  <ChevronLeft size={22} className="dash-tile-go" />
                </Link>

                <Link href={tile.addHref} className="dash-tile-add">
                  <Plus size={20} />

                  <span>{tile.addLabel}</span>
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
