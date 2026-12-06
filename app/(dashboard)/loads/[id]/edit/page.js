import connectToDatabase from "@/lib/mongodb";
import Load from "@/models/Load";
import EditLoadForm from "@/components/loads/EditLoadForm";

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

export default async function EditLoadPage({ params }) {
  const { id } = await params;
  const load = await getLoad(id);

  return <EditLoadForm load={load} />;
}