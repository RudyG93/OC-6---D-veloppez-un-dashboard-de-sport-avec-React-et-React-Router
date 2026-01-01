/**
 * Composant ProfileDetails
 * Affiche les détails du profil utilisateur (âge, genre, taille, poids)
 */

type ProfileDetailsProps = {
  age: number;
  gender: string;
  height: number;
  weight: number;
};

export default function ProfileDetails({ age, gender, height, weight }: ProfileDetailsProps) {
  // Formater la taille (ex: 165 → "1m65")
  const formattedHeight = `${Math.floor(height / 100)}m${String(height % 100).padStart(2, "0")}`;
  
  // Formater le genre (female → Femme, male → Homme)
  const formattedGender = gender.toLowerCase() === "female" ? "Femme" : 
                         gender.toLowerCase() === "male" ? "Homme" : 
                         gender;

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm">
      <h2 className="text-2xl font-semibold mt-6 mb-6">Votre profil</h2>
      <hr className="mb-6 opacity-30" />
      <div className="space-y-4 text-sportsee-black opacity-50 mb-6 text-lg">
        <p>Âge : {age} ans</p>
        <p>Genre : {formattedGender}</p>
        <p>Taille : {formattedHeight}</p>
        <p>Poids : {weight} kg</p>
      </div>
    </div>
  );
}
