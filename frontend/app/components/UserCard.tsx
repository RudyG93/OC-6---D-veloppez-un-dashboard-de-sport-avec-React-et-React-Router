/**
 * Composant UserCard
 * Affiche la carte du profil utilisateur avec photo et informations de base
 */

type UserCardProps = {
  profilePicture: string;
  fullName: string;
  memberSince: string;
};

export default function UserCard({ profilePicture, fullName, memberSince }: UserCardProps) {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm">
      <div className="flex items-center space-x-4">
        <img
          src={profilePicture}
          alt={fullName}
          className="w-32 h-32 object-cover rounded-xl"
        />
        <div>
          <h1 className="text-2xl font-semibold mb-1">{fullName}</h1>
          <p className="text-sportsee-black opacity-50 text-sm">Membre depuis le {memberSince}</p>
        </div>
      </div>
    </div>
  );
}
