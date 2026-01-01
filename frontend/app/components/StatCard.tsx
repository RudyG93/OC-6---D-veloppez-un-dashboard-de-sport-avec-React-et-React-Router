/**
 * Composant StatCard
 * Affiche une statistique dans une carte stylisée
 */

type StatCardProps = {
  label: string;
  value: string;
  subValue: string;
};

export default function StatCard({ label, value, subValue }: StatCardProps) {
  return (
    <div className="bg-sportsee-blue rounded-xl p-6 text-white">
      <p className="text-sm mb-2 opacity-90 mb-4">{label}</p>
      <p className="text-3xl">
        {value} <span className="text-xl font-normal opacity-70">{subValue}</span>
      </p>
    </div>
  );
}
