import { ElectiveFilter } from "@/components/ElectiveFilter";

export default function FilterPage() {
  return (
    <div className="mx-auto mt-12 max-w-4xl p-8">
      <h1 className="font-cinzel text-3xl font-bold tracking-wide">Course filter</h1>
      <p className="mt-3 text-xl text-[#5c3a21] dark:text-[#c4a45d]">Search the archive for optional tomes.</p>
      <div className="mt-8 border-2 border-double border-[#8b7355] bg-[#fffcf5] p-6 dark:border-[#d4af37] dark:bg-[#2a1b18]">
        <ElectiveFilter />
      </div>
    </div>
  );
}
