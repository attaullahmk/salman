// scripts/setupCollaborators.cjs
const { initializeApp } = require('firebase/app');
const { getFirestore, collection, addDoc, serverTimestamp } = require('firebase/firestore');
require('dotenv').config({ path: '../../.env' }); // Adjust path as needed

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
  measurementId: process.env.VITE_FIREBASE_MEASUREMENT_ID,
  databaseURL: process.env.VITE_FIREBASE_DATABASE_URL
};

console.log('Firebase Config:', firebaseConfig);
console.log('Setting up collaborators collection with sample data...');
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Collaborators data
const collaborators = [
  {
    name: 'Malika Bendechache',
    institution: 'University of Galway, Ireland',
    profile: 'https://www.universityofgalway.ie/our-research/people/malikabendechache/',
    role: 'Research Lead - Distributed Systems',
    title: 'Assistant Professor',
    affiliation: 'School of Computer Science',
    email: 'malika.bendechache@universityofgalway.ie',
    image: 'https://raw.githubusercontent.com/Salman7292/Dost_Muhmmad_portfolio/refs/heads/main/malika.png'
  },
  {
    name: 'Khwaja Naveed',
    institution: 'University of Gothenburg, Sweden',
    profile: 'https://www.gu.se/en/about/find-staff/khwajanaveed',
    role: 'Machine Learning Researcher',
    title: 'AI Researcher',
    affiliation: 'Department of Computer Science',
    email: 'khwaja.naveed@gu.se',
    image: 'https://raw.githubusercontent.com/Salman7292/Dost_Muhmmad_portfolio/refs/heads/main/naveed.jpeg'
  },
  {
    name: 'Dr. Iftikhar Ahmed',
    institution: 'University of Europe, Germany',
    profile: 'https://www.ue-germany.com/en/faculty/dr-iftikhar-ahmed',
    role: 'Cybersecurity & AI Expert',
    title: 'Professor of Cybersecurity',
    affiliation: 'Department of Computer Science',
    email: 'iftikhar.ahmed@ue-germany.de',
    image: 'https://raw.githubusercontent.com/Salman7292/Dost_Muhmmad_portfolio/refs/heads/main/ifthkhar.png'
  },
  {
    name: 'Dr. Sarah Johnson',
    institution: 'Massachusetts Institute of Technology, USA',
    profile: 'https://www.mit.edu/~sarahj',
    role: 'AI Systems Professor',
    title: 'Professor of Computer Science',
    affiliation: 'MIT CSAIL',
    email: 'sarah.johnson@mit.edu',
    image: ''
  },
  {
    name: 'Prof. Chen Wei',
    institution: 'Tsinghua University, China',
    profile: 'https://www.tsinghua.edu.cn/en/faculty/chenwei',
    role: 'AI Research Director',
    title: 'Professor of Artificial Intelligence',
    affiliation: 'Department of Computer Science',
    email: 'chen.wei@tsinghua.edu.cn',
    image: ''
  },
  {
    name: 'Dr. Elena Rodriguez',
    institution: 'Polytechnic University of Madrid, Spain',
    profile: 'https://www.upm.es/investigacion/elena-rodriguez',
    role: 'Senior Research Scientist',
    title: 'Senior Researcher',
    affiliation: 'AI Research Center',
    email: 'elena.rodriguez@upm.es',
    image: ''
  },
  {
    name: 'Prof. Michael Schmidt',
    institution: 'University of Vienna, Austria',
    profile: 'https://www.univie.ac.at/en/faculty/schmidt',
    role: 'Head of AI Department',
    title: 'Professor and Department Head',
    affiliation: 'Department of Artificial Intelligence',
    email: 'michael.schmidt@univie.ac.at',
    image: ''
  },
  {
    name: 'Dr. Aisha Mohammed',
    institution: 'University of Cape Town, South Africa',
    profile: 'https://www.uct.ac.za/staff/aisha-mohammed',
    role: 'Associate Professor',
    title: 'Associate Professor',
    affiliation: 'Department of Computer Science',
    email: 'aisha.mohammed@uct.ac.za',
    image: ''
  },
  {
    name: 'Prof. Kenji Tanaka',
    institution: 'University of Tokyo, Japan',
    profile: 'https://www.u-tokyo.ac.jp/en/faculty/tanaka',
    role: 'Research Director',
    title: 'Professor and Research Director',
    affiliation: 'AI Research Institute',
    email: 'kenji.tanaka@u-tokyo.ac.jp',
    image: ''
  },
  {
    name: 'Dr. Maria Silva',
    institution: 'University of Lisbon, Portugal',
    profile: 'https://www.ulisboa.pt/en/person/maria-silva',
    role: 'Senior Lecturer',
    title: 'Senior Lecturer',
    affiliation: 'Faculty of Sciences',
    email: 'maria.silva@ulisboa.pt',
    image: ''
  },
  {
    name: 'Prof. Alexei Petrov',
    institution: 'Moscow State University, Russia',
    profile: 'https://www.msu.ru/en/staff/petrov',
    role: 'Professor Emeritus',
    title: 'Professor Emeritus',
    affiliation: 'Department of Mathematics',
    email: 'alexei.petrov@msu.ru',
    image: ''
  },
  {
    name: 'Dr. Fatima Al-Mansoori',
    institution: 'Qatar University, Qatar',
    profile: 'https://www.qu.edu.qa/faculty/fatima-almansoori',
    role: 'Assistant Professor',
    title: 'Assistant Professor',
    affiliation: 'College of Engineering',
    email: 'fatima.almansoori@qu.edu.qa',
    image: ''
  },
  {
    name: 'Muhammad Salman',
    institution: 'University of Example, Pakistan',
    profile: 'https://example.com/salman',
    role: 'AI Research Assistant',
    title: 'AI Research Assistant',
    affiliation: 'Computer Science Department',
    email: 'salman@example.com',
    image: ''
  },
  {
    name: 'Asad Ali',
    institution: 'Example University, Pakistan',
    profile: 'https://example.com/asad',
    role: 'Data Scientist',
    title: 'Data Scientist',
    affiliation: 'AI Research Lab',
    email: 'asad.ali@example.com',
    image: ''
  },
  {
    name: 'Mushtaq Ali',
    institution: 'Example University, Pakistan',
    profile: 'https://example.com/mushtaq',
    role: 'ML Engineer',
    title: 'Machine Learning Engineer',
    affiliation: 'Data Science Department',
    email: 'mushtaq.ali@example.com',
    image: ''
  }
];

// Institutions data
const institutions = [
  {
    name: 'University of Galway',
    logo: 'https://raw.githubusercontent.com/Salman7292/Dost_Muhmmad_portfolio/refs/heads/main/Galway%20Round.png',
    description: 'Primary Affiliation',
    url: 'https://www.universityofgalway.ie'
  },
  {
    name: 'ADAPT Centre',
    logo: 'https://raw.githubusercontent.com/Salman7292/Dost_Muhmmad_portfolio/refs/heads/main/adapt-logo-4.png',
    description: 'Research Partner',
    url: 'https://www.adaptcentre.ie'
  },
  {
    name: 'CRT-AI',
    logo: 'https://raw.githubusercontent.com/Salman7292/Dost_Muhmmad_portfolio/refs/heads/main/crtai_logo.jpeg',
    description: 'AI Research Training',
    url: 'https://crt-ai.ie'
  },
  {
    name: 'University of Engineering & Technology, Peshawar',
    logo: 'https://raw.githubusercontent.com/Salman7292/Dost_Muhmmad_portfolio/refs/heads/main/UET.png',
    description: 'Engineering Institutions',
    url: 'https://www.uetpeshawar.edu.pk'
  },
  {
    name: 'Massachusetts Institute of Technology',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/0/0c/MIT_logo.svg',
    description: 'Research Collaboration',
    url: 'https://www.mit.edu'
  },
  {
    name: 'Stanford University',
    logo: 'https://identity.stanford.edu/wp-content/uploads/sites/3/2020/07/block-s-right.png',
    description: 'Academic Partner',
    url: 'https://www.stanford.edu'
  },
  {
    name: 'University of Oxford',
    logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/b/be/University_of_Oxford_emblem.svg/800px-University_of_Oxford_emblem.svg.png',
    description: 'Research Partnership',
    url: 'https://www.ox.ac.uk'
  },
  {
    name: 'University of Washington',
    logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/5/58/University_of_Washington_seal.svg/800px-University_of_Washington_seal.svg.png',
    description: 'US Partnership',
    url: 'https://www.washington.edu'
  },
];

async function setupCollections() {
  try {
    console.log('🚀 Starting data seeding process...\n');
    
    // Seed Collaborators
    console.log('📝 Seeding collaborators...');
    const collaboratorsCollection = collection(db, 'collaborators');
    let collaboratorSuccessCount = 0;
    
    for (let i = 0; i < collaborators.length; i++) {
      const collab = collaborators[i];
      try {
        const collaboratorData = {
          ...collab,
          createdAt: serverTimestamp(),
          createdBy: 'seed-script',
          updatedAt: serverTimestamp(),
          updatedBy: 'seed-script'
        };

        await addDoc(collaboratorsCollection, collaboratorData);
        collaboratorSuccessCount++;
        console.log(`✅ Added collaborator: ${collab.name}`);
        
        // Small delay to avoid rate limiting
        if (i < collaborators.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
        
      } catch (error) {
        console.error(`❌ Error adding collaborator ${i + 1}:`, error.message);
      }
    }
    
    console.log(`\n📊 Collaborators Summary: ${collaboratorSuccessCount}/${collaborators.length} added\n`);
    
    // Seed Institutions
    console.log('🏛️  Seeding institutions...');
    const institutionsCollection = collection(db, 'institutions');
    let institutionSuccessCount = 0;
    
    for (let i = 0; i < institutions.length; i++) {
      const inst = institutions[i];
      try {
        const institutionData = {
          ...inst,
          createdAt: serverTimestamp(),
          createdBy: 'seed-script'
        };

        await addDoc(institutionsCollection, institutionData);
        institutionSuccessCount++;
        console.log(`✅ Added institution: ${inst.name}`);
        
        // Small delay to avoid rate limiting
        if (i < institutions.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
        
      } catch (error) {
        console.error(`❌ Error adding institution ${i + 1}:`, error.message);
      }
    }
    
    console.log(`\n📊 Institutions Summary: ${institutionSuccessCount}/${institutions.length} added\n`);
    
    // Final Summary
    console.log('🎉 Data seeding completed!');
    console.log(`   Total Collaborators: ${collaboratorSuccessCount}`);
    console.log(`   Total Institutions: ${institutionSuccessCount}`);
    console.log('\n✅ You can now use the CollaboratorManager and Collaborators components!');
    
  } catch (error) {
    console.error('❌ Setup error:', error.message);
  } finally {
    process.exit(0);
  }
}

setupCollections();