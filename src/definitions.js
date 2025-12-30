// Core medical definitions - accessible globally
var coreMedicalDefinitions = {
    // Core Systems
    "blood": "The red liquid that circulates in the arteries and veins of humans and other vertebrate animals, carrying oxygen to and carbon dioxide from the tissues of the body.",
    "heart": "A hollow muscular organ that pumps the blood through the circulatory system by rhythmic contractions and dilations.",
    "brain": "An organ of soft nervous tissue contained in the skull of vertebrates, functioning as the coordinating center of sensation and intellectual and nervous activity.",
    "lung": "Each of the pair of organs situated within the rib cage, consisting of elastic sacs with branching passages into which air is drawn, so that oxygen can pass into the blood and carbon dioxide be removed.",
    "liver": "A large lobed glandular organ in the abdomen of vertebrates, involved in many metabolic processes.",
    "stomach": "The internal organ in which the major part of the digestion of food occurs.",
    "kidney": "Each of a pair of organs in the abdominal cavity of mammals, birds, and reptiles, excreting urine.",

    // Expanded Organs (USER REQUEST)
    "pancreas": "A large gland behind the stomach that secretes digestive enzymes into the duodenum and produces insulin and glucagon.",
    "gallbladder": "The small sac-shaped organ beneath the liver, in which bile is stored after secretion by the liver and before release into the intestine.",
    "spleen": "An abdominal organ involved in the production and removal of blood cells in most vertebrates and forming part of the immune system.",
    "bladder": "A membranous sac in humans and other animals, in which urine is collected for excretion.",
    "intestine": "The long, tube-like organ in the abdomen that completes digestion and absorption of nutrients (Small Intestine) and water (Large Intestine/Colon).",
    "colon": "The largest section of the large intestine, functioning in water absorption and formation of feces.",
    "thyroid": "A large ductless gland in the neck that secretes hormones regulating growth and development through the rate of metabolism.",
    "esophagus": "The part of the alimentary canal that connects the throat to the stomach.",
    "appendix": "A tube-shaped sac attached to an opening in the lower end of the large intestine.",
    "uterus": "The organ in the lower body of a woman or female mammal where offspring are conceived and in which they gestate before birth.",

    // Skeletal System (Bones)
    "skull": "The bony structure that forms the head in vertebrates, supporting the structures of the face and providing a protective cavity for the brain.",
    "mandible": "The jaw or a jawbone, especially the lower jawbone in mammals and fishes.",
    "vertebra": "Each of the series of small bones forming the backbone, having several projections for articulation and muscle attachment.",
    "clavicle": "The collarbone; a bone linking the scapula and sternum.",
    "scapula": "The shoulder blade; a large triangular flat bone lying in the upper back.",
    "sternum": "The breastbone; a long flat bone located in the central part of the chest.",
    "rib": "One of a series of curved bones that are articulated with the vertebrae and occur in pairs, twelve in humans, on either side of the body, forming the thoracic wall.",
    "humerus": "The bone of the upper arm or forelimb, forming joints at the shoulder and the elbow.",
    "radius": "The thicker and shorter of the two bones in the human forearm.",
    "ulna": "The thinner and longer of the two bones in the human forearm, on the side opposite to the thumb.",
    "carpal": "Any of the eight small bones forming the wrist.",
    "metacarpal": "Any of the five bones of the hand.",
    "phalanges": "The bones of the fingers and of the toes.",
    "pelvis": "The large bony structure near the base of the spine to which the hind limbs or legs are attached.",
    "femur": "The bone of the thigh or upper hind limb, articulating at the hip and the knee.",
    "patella": "The kneecap; a small bone located in front of the knee joint.",
    "tibia": "The large bone inside the lower leg; the shinbone.",
    "fibula": "The outer and smaller of the two bones between the knee and the ankle.",
    "tarsal": "Any of the seven bones forming the ankle.",
    "metatarsal": "Any of the bones of the foot.",

    // Tissues
    "epithelial tissue": "Tissue that lines the outer surfaces of organs and blood vessels throughout the body, as well as the inner surfaces of cavities in many internal organs.",
    "connective tissue": "Tissue that supports, protects, and gives structure to other tissues and organs in the body.",
    "muscle tissue": "Soft tissue that composes muscles in animal bodies, and gives rise to muscles' ability to contract.",
    "nervous tissue": "The main tissue component of the two parts of the nervous system; the brain and spinal cord of the central nervous system, and the branching peripheral nerves.",
    "adipose tissue": "Body fat, or simply fat is a loose connective tissue composed mostly of adipocytes.",
    "cartilage": "A resilient and smooth elastic tissue, stiffness and flexible connective tissue found in many areas in the bodies of humans and other animals.",
    "bone tissue": "A hard tissue, a type of specialized connective tissue. It has a honeycomb-like matrix internally, which helps to give the bone rigidity.",

    "posterior": "Further back in position; of or nearer the rear or hind end, especially of the body or a part of it.",
    "pituitary gland": "The major endocrine gland. A pea-sized body attached to the base of the brain, the pituitary is important in controlling growth and development and the functioning of the other endocrine glands.",
    "anemia": "A condition marked by a deficiency of red blood cells or of hemoglobin in the blood, resulting in pallor and weariness.",
    "diabetes": "A disease in which the body’s ability to produce or respond to the hormone insulin is impaired, resulting in abnormal metabolism of carbohydrates and elevated levels of glucose in the blood and urine.",
    "cancer": "A disease caused by an uncontrolled division of abnormal cells in a part of the body.",
    "virus": "A small infectious agent that replicates only inside the living cells of an organism.",
    "bacteria": "Microscopic living organisms, usually one-celled, that can be found everywhere.",
    "doctor": "A qualified practitioner of medicine; a physician.",
    "surgery": "The treatment of injuries or disorders of the body by incision or manipulation, especially with instruments.",
    "nurse": "A person trained to care for the sick or infirm, especially in a hospital.",
    "bone": "Any of the pieces of hard, whitish tissue making up the skeleton in humans and other vertebrates.",
    "muscle": "A band or bundle of fibrous tissue in a human or animal body that has the ability to contract, producing movement in or maintaining the position of parts of the body.",
    "skin": "The thin layer of tissue forming the natural outer covering of the body of a person or animal.",
    "cell": "The smallest structural and functional unit of an organism.",
    "tissue": "Any of the distinct types of material of which animals or plants are made, consisting of specialized cells and their products."
};

// Make it available if verifying in node/testing
if (typeof module !== 'undefined') {
    module.exports = coreMedicalDefinitions;
}
