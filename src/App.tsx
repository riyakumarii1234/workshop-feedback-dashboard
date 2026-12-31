import { useState } from 'react'
import { BrowserRouter, Routes, Route, Link, useNavigate, useParams } from 'react-router-dom'
import { jsPDF } from 'jspdf'
import { db } from "./firebase";
import { collection, addDoc } from "firebase/firestore";

type Workshop = { id: string, title: string, date: string, venue: string , isOpen: boolean}

function Home() {
  const nav = useNavigate()
  const [user, setUser] = useState('')
  const [pass, setPass] = useState('')
  return (
    <div style={{ maxWidth: 450, margin: '40px auto', fontFamily: 'sans-serif', padding: 20, border: '1px solid #ddd', borderRadius: 12 }}>
      <h2>Workshop Certificate System</h2>
      <p>Admin Login (Demo)</p>
      <p style={{ background: '#fff3cd', padding: 10 }}>User: <b>admin</b><br/>Pass: <b>admin123</b></p>
      <input placeholder="Username" value={user} onChange={e => setUser(e.target.value)} style={input} />
      <input placeholder="Password" type="password" value={pass} onChange={e => setPass(e.target.value)} style={input} />
      <button style={btn} onClick={() => { if (user === 'admin' && pass === 'admin123') nav('/admin'); else alert('Galat password! admin / admin123 likho') }}>Login</button>
    </div>
  )
}

function Admin() {
  const nav = useNavigate()
  const [title, setTitle] = useState('')
  const [date, setDate] = useState('')
  const [venue, setVenue] = useState('')
  const [workshops, setWorkshops] = useState<Workshop[]>(() => JSON.parse(localStorage.getItem('workshops') || '[]'))
  const create = () => {
    if (!title || !date) return alert('Title aur Date bharo')
    const w: Workshop = { id: Date.now().toString(), title, date, venue , isOpen: true}
    const all = [...workshops, w]
    localStorage.setItem('workshops', JSON.stringify(all))
    setWorkshops(all); setTitle(''); setDate(''); setVenue(''); alert('Workshop is!')
  }
  return (
    <div style={{ maxWidth: 600, margin: '30px auto', fontFamily: 'sans-serif', padding: 20 }}>
      <h2>Create Workshop</h2>
      <input placeholder="Workshop Title - ex: React Workshop" value={title} onChange={e => setTitle(e.target.value)} style={input} />
      <input type="date" value={date} onChange={e => setDate(e.target.value)} style={input} />
      <input placeholder="Venue" value={venue} onChange={e => setVenue(e.target.value)} style={input} />
      <button style={btn} onClick={create}>Create Workshop + Generate Link</button>
      <h3 style={{ marginTop: 30 }}>your Workshops:</h3>
      {workshops.map(w => (
        <div key={w.id} style={{ border: '1px solid #ddd', padding: 15, borderRadius: 10, marginBottom: 10 }}>
          <b>{w.title}</b> - {w.date} - {w.venue}<br />
          <p>Student Link:</p>
          <code style={{ background: '#eee', padding: 5 }}>{window.location.origin}/form/{w.id}</code><br /><br />
          <button onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/form/${w.id}`); alert('Link is copied!') }}>Copy Link</button>
          <button style={{ marginLeft: 10 }} onClick={() => nav(`/form/${w.id}`)}>open form</button>
          <button style={{ marginLeft: 10 }} onClick={() => { const updated = workshops.map(x => x.id === w.id ? { ...x, isOpen: !x.isOpen } : x); setWorkshops(updated); localStorage.setItem('workshops', JSON.stringify(updated)); }}>{w.isOpen === false ? 'Turn ON' : 'Turn OFF'}</button>
        </div>
      ))}
      <br /><Link to="/">Logout</Link>
    </div>
  )
}

function StudentForm() {
  const { id } = useParams()
  const nav = useNavigate()
  const workshops: Workshop[] = JSON.parse(localStorage.getItem('workshops') || '[]')
  const w = workshops.find(x => x.id === id)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [college, setCollege] = useState('')
  const [feedback, setFeedback] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [otp, setOtp] = useState('')
  if (!w) return <div style={{ padding: 30 }}>Workshop not found. please take link from admin.</div>
  if (w.isOpen === false) return <div style={{ padding: 30, textAlign: 'center', fontFamily: 'sans-serif' }}><h2>This form is closed</h2><p>Please contact admin.</p></div>
  return (
    <div style={{ maxWidth: 500, margin: '30px auto', fontFamily: 'sans-serif', padding: 20, border: '1px solid #ddd', borderRadius: 12 }}>
      <h2>{w.title}</h2>
      <p>{w.date} | {w.venue}</p>
      <h3>Feedback Form</h3>
      <input placeholder="Student Name" value={name} onChange={e => setName(e.target.value)} style={input} />
      <input placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} style={input} />
      <input placeholder="Phone" value={phone} onChange={e => setPhone(e.target.value)} style={input} />
      <input placeholder="College" value={college} onChange={e => setCollege(e.target.value)} style={input} />
      <textarea placeholder="Feedback likho..." value={feedback} onChange={e => setFeedback(e.target.value)} style={{ ...input, height: 80 }} />
      {!otpSent ? (
        <button style={btn} onClick={() => { if (!name || !email) return alert('fill name and email'); setOtpSent(true); alert('Demo OTP: 123456') }}>Send OTP</button>
      ) : (
        <>
          <p style={{ background: '#fff3cd', padding: 10 }}>OTP for demo: <b>123456</b></p>
          <input placeholder="OTP likho - 123456" value={otp} onChange={e => setOtp(e.target.value)} style={input} />
          <button style={btn} onClick={async () => { if (otp !== '123456') return alert('Galat OTP!'); await addDoc(collection(db, "feedbacks"), { name, email, phone, college, workshop: w.title, date: w.date }); localStorage.setItem('lastCert', JSON.stringify({ name, email, phone, college, workshop: w.title, date: w.date })); nav('/certificate') }}>Verify OTP & Submit Feedback</button>
        </>
      )}
    </div>
  )
}

function Certificate() {
  const data = JSON.parse(localStorage.getItem('lastCert') || '{}')
  const download = () => {
const doc = new jsPDF({
orientation: 'landscape',
unit: 'mm',
format: 'a4'
});
const W = 297;
const H = 210;
doc.setDrawColor(201,162,39);
doc.setLineWidth(2);
doc.rect(6,6,W-12,H-12);
doc.setLineWidth(0.5);
doc.rect(10,10,W-20,H-20);
    doc.setFont('helvetica','bold');
doc.setFontSize(9);
doc.setTextColor(15,42,92);
doc.text(
'WORKSHOP FEEDBACK SYSTEM',
W/2,24,{align:'center'}
);
doc.setFont('times','bold');
doc.setFontSize(42);
doc.setTextColor(15,42,92);
doc.text(
'CERTIFICATE',
W/2,48,{align:'center'}
);
doc.setFont('helvetica','normal');
doc.setFontSize(12);
doc.setTextColor(120,120,120);
doc.text(
'OF PARTICIPATION',
W/2,56,{align:'center'}
);
    doc.setFont('times','bolditalic');
doc.setFontSize(34);
doc.setTextColor(15,42,92);
doc.text(
data.name || 'Student',
W/2,88,{align:'center'}
);
doc.setFont('helvetica','normal');
doc.setFontSize(12);
doc.setTextColor(60,60,60);
doc.text(
'has successfully participated in',
W/2,102,{align:'center'}
);
doc.setFont('helvetica','bold');
doc.setFontSize(16);
doc.setTextColor(201,162,39);
doc.text(
data.workshop || 'Workshop',
W/2,113,{align:'center'}
);
doc.setFontSize(11);
doc.setTextColor(80,80,80);
doc.text(
`${data.date || ''} | ${data.college || ''}`,
W/2,124,{align:'center'}
);
doc.setFont('helvetica','bold');
doc.setFontSize(10);
doc.setTextColor(15,42,92);
doc.text('___________',45,165);
doc.text('___________',W-45,165,
{align:'center'});
doc.setFontSize(9);
doc.text('Organizer',45,172);
doc.text('Principal',W-45,172,
{align:'center'});
doc.save(`${data.name}-certificate.pdf`);
};
  return (
    <>
    <h2 style={{ textAlign: 'center' }}>Thank You! Your feedback has been submitted.</h2>
    <div style={{
maxWidth: 750,
margin: '30px auto',
fontFamily: 'Georgia, serif',
textAlign: 'center',
background: 'white',
border: '3px solid #C9A227',
outline: '1px solid #C9A227',
outlineOffset: '8px',
padding: '40px 30px'
}}>
<p style={{color:'#0F2A5C',fontWeight:'bold',letterSpacing:'2px',fontSize:12}}>WORKSHOP FEEDBACK SYSTEM</p>
<h1 style={{color:'#0F2A5C',fontSize:42,margin:'10px 0'}}>CERTIFICATE</h1>
<p style={{color:'#888',letterSpacing:'4px'}}>OF PARTICIPATION</p>
<hr style={{width:80,border:'1px solid #C9A227'}} />
<p>This is to certify that</p>
<h2 style={{color:'#0F2A5C',fontSize:34,fontStyle:'italic'}}>{data.name}</h2>
<p>has successfully participated in <b>{data.workshop}</b></p>
<p>Date: {data.date} | College: {data.college}</p>
<div style={{display:'flex',justifyContent:'space-between',marginTop:40,padding:'0 40px'}}>
<p>___________<br/>Organizer</p>
<p>___________<br/>Principal</p>
</div>
<button style={btn} onClick={download}>Download PDF Certificate</button>
<br /><br />
<p style={{color:'green'}}>Email / WhatsApp: pdf download in demo mode.</p>
<Link to="/">go to home</Link>
</div>
    </>
  )
}

const input: any = { width: '100%', padding: 12, marginBottom: 12, borderRadius: 8, border: '1px solid #ccc', boxSizing: 'border-box' }
const btn: any = { width: '100%', padding: 12, background: 'black', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 16 }

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/form/:id" element={<StudentForm />} />
        <Route path="/certificate" element={<Certificate />} />
      </Routes>
    </BrowserRouter>
  )
}
