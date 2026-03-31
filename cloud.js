let cloudEnabled=false,auth=null,db=null,firebaseUser=null;
export async function initCloud(onAuthChanged){
  try{
    const cfg=await import('./firebase-config.js');
    const appMod=await import('https://www.gstatic.com/firebasejs/10.13.2/firebase-app.js');
    const authMod=await import('https://www.gstatic.com/firebasejs/10.13.2/firebase-auth.js');
    const fsMod=await import('https://www.gstatic.com/firebasejs/10.13.2/firebase-firestore.js');
    const app=appMod.initializeApp(cfg.firebaseConfig);
    auth=authMod.getAuth(app); db=fsMod.getFirestore(app); cloudEnabled=true;
    authMod.onAuthStateChanged(auth,user=>{firebaseUser=user||null; onAuthChanged&&onAuthChanged(firebaseUser)});
    return {enabled:true,message:'Firebase configured.'};
  }catch(e){ cloudEnabled=false; return {enabled:false,message:'Firebase not configured. Local mode remains active.'}; }
}
export function isCloudEnabled(){return cloudEnabled}
export function getCurrentUser(){return firebaseUser}
export async function signUp(email,password){ if(!cloudEnabled) throw new Error('Firebase not configured.'); const m=await import('https://www.gstatic.com/firebasejs/10.13.2/firebase-auth.js'); return m.createUserWithEmailAndPassword(auth,email,password) }
export async function signIn(email,password){ if(!cloudEnabled) throw new Error('Firebase not configured.'); const m=await import('https://www.gstatic.com/firebasejs/10.13.2/firebase-auth.js'); return m.signInWithEmailAndPassword(auth,email,password) }
export async function signOutUser(){ if(!cloudEnabled) throw new Error('Firebase not configured.'); const m=await import('https://www.gstatic.com/firebasejs/10.13.2/firebase-auth.js'); return m.signOut(auth) }
export async function syncSnapshot(snapshot){ if(!cloudEnabled||!firebaseUser) throw new Error('Cloud sync unavailable.'); const fs=await import('https://www.gstatic.com/firebasejs/10.13.2/firebase-firestore.js'); await fs.setDoc(fs.doc(db,'familyAlbums',firebaseUser.uid),{...snapshot,updatedAt:new Date().toISOString(),uid:firebaseUser.uid},{merge:true}); return true }
export async function fetchSnapshot(){ if(!cloudEnabled||!firebaseUser) throw new Error('Cloud sync unavailable.'); const fs=await import('https://www.gstatic.com/firebasejs/10.13.2/firebase-firestore.js'); const s=await fs.getDoc(fs.doc(db,'familyAlbums',firebaseUser.uid)); return s.exists()?s.data():null }
