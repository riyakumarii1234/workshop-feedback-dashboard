import { jsPDF } from "jspdf";

export default function
CertificateDownload({ student, workshop }) {

const downloadPDF = () => {
const doc = new jsPDF({
orientation: "landscape",
unit: "mm",
format: "a4"
});
const W = 297;
const H = 210;
  doc.setDrawColor(201,162,39);
doc.setLineWidth(2);
doc.rect(6,6,W-12,H-12);
doc.setLineWidth(0.5);
doc.rect(10,10,W-20,H-20);

doc.setFillColor(201,162,39);
doc.circle(6,6,2,"F");
doc.circle(W-6,6,2,"F");
doc.circle(6,H-6,2,"F");
doc.circle(W-6,H-6,2,"F");

doc.setFont("helvetica","bold");
doc.setFontSize(9);
doc.setTextColor(15,42,92);
doc.text(
"WORKSHOP FEEDBACK SYSTEM",
W/2,24,{align:"center"}
);
  doc.setFont("times","bold");
doc.setFontSize(42);
doc.setTextColor(15,42,92);
doc.text(
"CERTIFICATE",
W/2,48,{align:"center"}
);

doc.setFont("helvetica","normal");
doc.setFontSize(12);
doc.setTextColor(120,120,120);
doc.text(
"OF PARTICIPATION",
W/2,56,{align:"center"}
);

doc.setDrawColor(201,162,39);
doc.setLineWidth(0.8);
doc.line(W/2-30,62,W/2+30,62);

doc.setFontSize(11);
doc.setTextColor(80,80,80);
doc.text(
"proudly presented to",
W/2,72,{align:"center"}
);
  doc.setFont("times","bolditalic");
doc.setFontSize(34);
doc.setTextColor(15,42,92);
doc.text(
student?.name || "Student",
W/2,88,{align:"center"}
);

doc.setFont("helvetica","normal");
doc.setFontSize(12);
doc.setTextColor(60,60,60);
doc.text(
"For completing workshop on",
W/2,102,{align:"center"}
);

doc.setFont("helvetica","bold");
doc.setFontSize(16);
doc.setTextColor(201,162,39);
doc.text(
workshop?.workshopName || "Workshop",
W/2,113,{align:"center"}
);

doc.setFontSize(11);
doc.setTextColor(80,80,80);
doc.text(
`${workshop?.college || ""} ${workshop?.date || ""}`,
W/2,124,{align:"center"}
);

doc.setFont("helvetica","bold");
doc.setFontSize(10);
doc.setTextColor(15,42,92);
doc.text("___________",45,165);
doc.text("___________",W-45,165,
{align:"center"});
doc.setFontSize(9);
doc.text("Organizer",45,172);
doc.text("Principal",W-45,172,
{align:"center"});

doc.save("Certificate.pdf");
};

return (
<button onClick={downloadPDF}>
Download Certificate PDF
</button>
);
}
