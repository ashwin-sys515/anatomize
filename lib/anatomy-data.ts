export type OrganId = 'heart' | 'lungs' | 'brain' | 'liver' | 'stomach' | 'intestines' | 'kidneys'
export type SystemId = 'all' | 'cardiovascular' | 'respiratory' | 'nervous' | 'digestive' | 'urinary'
export type Organ = {
  id: OrganId; name: string; latin: string; system: Exclude<SystemId, 'all'>; color: string;
  overview: string; location: string; function: string; clinical: string;
  facts: [string, string][]; structures: [string, string][]; source: string;
}
export const systems: { id: SystemId; name: string; description: string }[] = [
  { id: 'all', name: 'All systems', description: 'The connected human body' },
  { id: 'cardiovascular', name: 'Cardiovascular', description: 'Transport & circulation' },
  { id: 'respiratory', name: 'Respiratory', description: 'Breathing & gas exchange' },
  { id: 'nervous', name: 'Nervous', description: 'Control & communication' },
  { id: 'digestive', name: 'Digestive', description: 'Digestion & absorption' },
  { id: 'urinary', name: 'Urinary', description: 'Filtration & fluid balance' },
]
const source = 'https://openstax.org/books/anatomy-and-physiology-2e/pages/'
export const organs: Organ[] = [
  {
    id: 'heart', name: 'Heart', latin: 'Cor', system: 'cardiovascular', color: '#ef756e',
    overview: 'A muscular, four-chambered organ that drives blood through the pulmonary and systemic circulations, delivering oxygen and nutrients throughout the body.',
    location: 'Located in the middle mediastinum, between the lungs and behind the sternum. The apex points inferiorly and toward the subject’s left; the heart rests on the diaphragm.',
    function: 'The right ventricle pumps blood to the lungs for gas exchange. The left ventricle pumps oxygenated blood into the aorta. Valves maintain one-way flow, while coronary arteries supply the myocardium.',
    clinical: 'A blockage of a coronary artery can cause myocardial ischemia (inadequate blood supply). Prolonged ischemia can lead to myocardial infarction, or death of heart muscle. This is distinct from cardiac arrest.',
    facts: [['4', 'Chambers'], ['4', 'Valves'], ['~250–350 g', 'Adult mass']],
    structures: [['Atria', 'The right and left receiving chambers.'], ['Ventricles', 'The pumping chambers; the left has a thicker muscular wall.'], ['Heart valves', 'Tricuspid, pulmonary, mitral, and aortic valves.'], ['Myocardium', 'The cardiac muscle layer that generates contraction.']],
    source: source + '19-1-heart-anatomy',
  },
  {
    id: 'lungs', name: 'Lungs', latin: 'Pulmones', system: 'respiratory', color: '#bb95ad',
    overview: 'Paired respiratory organs that exchange oxygen and carbon dioxide between inhaled air and pulmonary capillary blood across the alveolar–capillary membrane.',
    location: 'Occupy the right and left pleural cavities, lateral to the mediastinum. Their bases rest on the diaphragm; the left lung has a cardiac notch adjacent to the heart.',
    function: 'Air travels through bronchi and bronchioles to alveoli. Oxygen diffuses into blood and carbon dioxide diffuses into alveolar air. Ventilation and perfusion must be matched for efficient exchange.',
    clinical: 'Air in the pleural cavity is a pneumothorax. It disrupts the pressure relationship that normally keeps the lung expanded and can allow lung collapse.',
    facts: [['3', 'Right lobes'], ['2', 'Left lobes'], ['2', 'Pleural cavities']],
    structures: [['Bronchi', 'Conduct air into each lung and branch into smaller airways.'], ['Alveoli', 'Thin-walled air spaces where gas exchange occurs.'], ['Pleura', 'Visceral and parietal layers separated by a thin fluid-filled space.'], ['Hilum', 'The medial entry and exit region for bronchi, vessels, and nerves.']],
    source: source + '22-2-the-lungs',
  },
  {
    id: 'brain', name: 'Brain', latin: 'Encephalon', system: 'nervous', color: '#c3a4be',
    overview: 'The central integrative organ of the nervous system, responsible for perception, voluntary movement, cognition, memory, and regulation of essential physiological functions.',
    location: 'Within the cranial cavity, enclosed by the meninges and cushioned by cerebrospinal fluid. The brainstem continues inferiorly into the spinal cord through the foramen magnum.',
    function: 'The cerebrum supports higher processing and voluntary action. The cerebellum coordinates movement and balance. The brainstem contains vital autonomic centers and pathways between brain and spinal cord.',
    clinical: 'A stroke is brain injury from interrupted blood supply or bleeding. The resulting deficits depend on the location and extent of affected neural tissue.',
    facts: [['2', 'Hemispheres'], ['3', 'Meningeal layers'], ['CNS', 'Division']],
    structures: [['Cerebrum', 'Two hemispheres with frontal, parietal, temporal, and occipital lobes.'], ['Diencephalon', 'Includes the thalamus and hypothalamus.'], ['Cerebellum', 'Coordinates timing, precision, and motor learning.'], ['Brainstem', 'Midbrain, pons, and medulla oblongata.']],
    source: source + '13-2-the-central-nervous-system',
  },
  {
    id: 'liver', name: 'Liver', latin: 'Hepar', system: 'digestive', color: '#b36b59',
    overview: 'A large gland with metabolic, synthetic, storage, and digestive roles. It processes absorbed nutrients and produces bile, which supports fat digestion and absorption.',
    location: 'Predominantly in the right upper quadrant of the abdomen, immediately inferior to the diaphragm. Its left lobe extends across the midline, superior to part of the stomach.',
    function: 'Hepatocytes produce bile and plasma proteins, regulate nutrient metabolism, and transform many drugs and toxins. The hepatic portal vein brings nutrient-rich blood from the digestive tract.',
    clinical: 'Chronic liver injury can cause fibrosis and cirrhosis. Distortion of hepatic architecture can impair synthetic function and increase resistance to portal blood flow.',
    facts: [['Bile', 'Secretion'], ['2', 'Blood inflows'], ['Hepatocyte', 'Principal cell']],
    structures: [['Hepatic lobules', 'Microscopic functional arrangements around central veins.'], ['Portal triads', 'Branches of the portal vein, hepatic artery, and bile duct.'], ['Sinusoids', 'Vascular channels in which blood contacts hepatocytes.'], ['Bile ducts', 'Carry bile toward the gallbladder and duodenum.']],
    source: source + '23-6-accessory-organs-in-digestion-the-liver-pancreas-and-gallbladder',
  },
  {
    id: 'stomach', name: 'Stomach', latin: 'Gaster', system: 'digestive', color: '#d79685',
    overview: 'An expandable muscular organ that temporarily stores food, mixes it with gastric secretions, and begins substantial protein digestion before releasing chyme into the duodenum.',
    location: 'In the epigastric and left upper abdominal regions, between the esophagus and duodenum. It lies inferior to the diaphragm and anterior to the pancreas.',
    function: 'Muscle layers churn ingested material. Parietal cells secrete acid and intrinsic factor; chief cells release pepsinogen. Mucus and bicarbonate help protect the lining from acid.',
    clinical: 'Peptic ulcers are mucosal defects commonly associated with Helicobacter pylori infection or NSAID use. Injury occurs when mucosal defenses are overwhelmed.',
    facts: [['4', 'Main regions'], ['3', 'Muscle layers'], ['Chyme', 'Mixed output']],
    structures: [['Cardia & fundus', 'The entry region and superior dome.'], ['Body', 'The large central reservoir and mixing region.'], ['Pylorus', 'The outlet that regulates delivery into the duodenum.'], ['Gastric rugae', 'Mucosal folds that flatten as the stomach expands.']],
    source: source + '23-4-the-stomach',
  },
  {
    id: 'intestines', name: 'Intestines', latin: 'Intestina', system: 'digestive', color: '#c89983',
    overview: 'The small and large intestines continue digestion and absorption, reclaim water and electrolytes, and move undigested material toward elimination.',
    location: 'The small intestine occupies much of the central and lower abdomen. The colon frames it peripherally and continues into the rectum in the pelvis.',
    function: 'Most nutrient digestion and absorption occur in the small intestine. Villi and microvilli increase absorptive area. The large intestine absorbs remaining water and electrolytes and forms feces.',
    clinical: 'Intestinal obstruction prevents normal passage of contents. Impaired intestinal blood supply can also injure the mucosa and compromise the bowel wall.',
    facts: [['3', 'Small bowel regions'], ['Villi', 'Absorption'], ['Colon', 'Water recovery']],
    structures: [['Duodenum', 'Receives gastric chyme, bile, and pancreatic secretions.'], ['Jejunum & ileum', 'Major sites of nutrient absorption.'], ['Cecum & colon', 'The proximal large bowel and its framing segments.'], ['Rectum', 'Stores feces before defecation.']],
    source: source + '23-5-the-small-and-large-intestines',
  },
  {
    id: 'kidneys', name: 'Kidneys', latin: 'Renes', system: 'urinary', color: '#ba756c',
    overview: 'Paired organs that filter plasma, regulate fluid and electrolyte balance, maintain acid–base homeostasis, and excrete metabolic wastes in urine.',
    location: 'Retroperitoneal: behind the parietal peritoneum, on either side of the vertebral column, roughly T12–L3. The right kidney usually lies slightly lower because of the liver.',
    function: 'Nephrons filter blood and modify filtrate through reabsorption and secretion. The kidneys also secrete renin and erythropoietin and activate vitamin D.',
    clinical: 'Obstruction of urinary flow can cause dilation of the collecting system, called hydronephrosis. Sustained obstruction can damage renal tissue.',
    facts: [['2', 'Organs'], ['Nephron', 'Functional unit'], ['T12–L3', 'Approx. level']],
    structures: [['Cortex', 'Contains renal corpuscles and convoluted tubules.'], ['Medulla', 'Contains pyramids, loops of Henle, and collecting ducts.'], ['Renal pelvis', 'Collects urine from calyces and drains into the ureter.'], ['Renal hilum', 'The medial passage for vessels, nerves, and the pelvis.']],
    source: source + '25-3-gross-anatomy-of-the-kidney',
  },
]
export const questions = [
  { question: 'Which chamber pumps blood into the systemic circulation?', options: ['Right atrium', 'Right ventricle', 'Left atrium', 'Left ventricle'], correct: 3, explanation: 'The left ventricle ejects oxygenated blood through the aortic valve into the aorta. Its thicker myocardium generates the pressure required for systemic circulation.' },
  { question: 'Which statement about the lungs is correct?', options: ['The left lung has three lobes', 'The right lung has three lobes', 'Both lungs have two lobes', 'Gas exchange occurs in the trachea'], correct: 1, explanation: 'The right lung has superior, middle, and inferior lobes. The left has two lobes and a cardiac notch. Alveoli, not the trachea, are the principal gas-exchange sites.' },
  { question: 'Which structure is primarily responsible for coordinating movement and balance?', options: ['Cerebellum', 'Thalamus', 'Hypothalamus', 'Occipital cortex'], correct: 0, explanation: 'The cerebellum integrates sensory and motor information to coordinate the timing and precision of movements and support balance.' },
  { question: 'What is the principal site of nutrient absorption?', options: ['Esophagus', 'Stomach', 'Small intestine', 'Rectum'], correct: 2, explanation: 'The small intestine is the principal site of nutrient absorption. Its folds, villi, and microvilli provide a large absorptive surface.' },
  { question: 'The kidneys are described as retroperitoneal. What does this mean?', options: ['Inside the pleural cavities', 'Behind the parietal peritoneum', 'Within the intestinal lumen', 'Above the diaphragm'], correct: 1, explanation: 'Retroperitoneal organs lie posterior to the parietal peritoneum. The kidneys sit against the posterior abdominal wall, with the right usually a little lower than the left.' },
]
