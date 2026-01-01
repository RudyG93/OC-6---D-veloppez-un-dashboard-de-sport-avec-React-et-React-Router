/**
 * Composant UserProfileHeader
 * Affiche l'en-tête du profil utilisateur sur le dashboard
 */

type UserProfileHeaderProps = {
  profilePicture: string;
  fullName: string;
  memberSince: string;
  totalDistance: number;
};

export default function UserProfileHeader({
  profilePicture,
  fullName,
  memberSince,
  totalDistance,
}: UserProfileHeaderProps) {
  return (
    <section className="max-w-7xl mx-auto">
      <div className="flex flex-col lg:flex-row items-center justify-between bg-white p-6 rounded-xl gap-4">
        {/* Informations utilisateur */}
        <div className="flex flex-row justify-left items-center space-x-4">
          <img
            src={profilePicture}
            alt={fullName}
            className="object-cover w-25 h-25 rounded-xl"
          />
          <div>
            <h1 className="text-xl font-semibold">{fullName}</h1>
            <p className="text-sportsee-black opacity-50 text-xs">Membre depuis le {memberSince}</p>
          </div>
        </div>

        {/* Distance totale */}
        <div className="flex flex-row items-center justify-center lg:justify-right space-x-4 lg:space-x-8">
          <p className="text-sportsee-black opacity-50 text-xs whitespace-nowrap self-center">
            Distance totale parcourue
          </p>
          <div className="bg-sportsee-blue flex items-center justify-center px-6 py-3 rounded-lg min-w-[120px]">
            <p className="font-semibold text-white text-lg">{totalDistance} km</p>
          </div>
        </div>
      </div>
    </section>
  );
}
