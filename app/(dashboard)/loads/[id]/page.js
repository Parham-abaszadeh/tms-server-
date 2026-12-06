import connectToDatabase from "@/lib/mongodb";
import Load from "@/models/Load";
import Link from "next/link";
import DeleteLoadButton from "@/components/loads/DeleteLoadButton";
import {
  ArrowRight,
  Package,
  Building2,
  MapPin,
  Route,
  Truck,
  Pencil,
} from "lucide-react";

/* =========================================================
   تبدیل نوع بار به فارسی
========================================================= */

const barTypeLabels = {
  food: "مواد غذایی",
  industrial: "قطعات صنعتی",
  construction: "مصالح ساختمانی",
  agriculture: "محصولات کشاورزی",
  other: "سایر",
};

function getBarTypeLabel(value) {
  return barTypeLabels[value] || value || "—";
}

/* =========================================================
   تبدیل نوع خودرو به فارسی
========================================================= */

const vehicleTypeLabels = {
  truck: "کامیون",
  trailer: "تریلی",
  pickup: "نیسان",
  van: "وانت",
};

function getVehicleTypeLabel(value) {
  return vehicleTypeLabels[value] || value || "—";
}

async function getLoad(id) {
  await connectToDatabase();

  let load = null;

  try {
    load = await Load.findById(id).lean();
  } catch {
    load = null;
  }

  if (!load) {
    throw new Error("بار پیدا نشد");
  }

  return JSON.parse(JSON.stringify(load));
}

export default async function LoadDetailsPage({ params }) {
  const { id } = await params;
  const load = await getLoad(id);

  return (
    <main className="main-content">
      {/* Header */}
      <div className="page-heading page-heading-with-action">
        <div>
          <div className="driver-back-wrap">
            <Link href="/loads" className="driver-back-button">
              <span className="driver-back-icon">
                <ArrowRight size={16} />
              </span>
              بازگشت به بارها
            </Link>
          </div>

          <h1>{load.title}</h1>
          <p>مشاهده اطلاعات کامل بار</p>
        </div>

        <div className="page-heading-actions">
          <Link
            href={`/loads/${load._id}/edit`}
            className="primary-action-button"
          >
            <Pencil size={18} />
            ویرایش
          </Link>

          <DeleteLoadButton loadId={load._id} />
        </div>
      </div>

      {/* Card */}
      <section className="details-card">
        <div className="details-grid">

          <div className="details-item">
            <Package size={20} />
            <div>
              <span>نوع بار</span>
              <strong>{getBarTypeLabel(load.barType)}</strong>
            </div>
          </div>

          <div className="details-item">
            <Building2 size={20} />
            <div>
              <span>شرکت</span>
              <strong>{load.companyName || "—"}</strong>
            </div>
          </div>

          <div className="details-item">
            <MapPin size={20} />
            <div>
              <span>مبدأ</span>
              <strong>{load.origin}</strong>
            </div>
          </div>

          <div className="details-item">
            <MapPin size={20} />
            <div>
              <span>مقصد</span>
              <strong>{load.destination}</strong>
            </div>
          </div>

          <div className="details-item">
            <Route size={20} />
            <div>
              <span>مسافت</span>
              <strong>{load.distance} کیلومتر</strong>
            </div>
          </div>

          <div className="details-item">
            <Truck size={20} />
            <div>
              <span>نوع خودرو</span>
              <strong>{getVehicleTypeLabel(load.vehicleType)}</strong>
            </div>
          </div>

        </div>
      </section>
    </main>
  );
}
