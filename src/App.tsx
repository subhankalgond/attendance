import { useState, useEffect } from 'react';
import { students } from './data/students';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

function App() {
  const [attendance, setAttendance] = useState<Record<string, boolean>>({});
  const [dateStr, setDateStr] = useState<string>('');
  const [message, setMessage] = useState<{ text: string, type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    const today = new Date();
    const formattedDate = today.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    setDateStr(formattedDate);
    
    // Initialize all as present
    const initialAttendance: Record<string, boolean> = {};
    students.forEach(student => {
      initialAttendance[student.rollNo] = true;
    });
    setAttendance(initialAttendance);
  }, []);

  const toggleAttendance = (rollNo: string) => {
    setAttendance(prev => ({
      ...prev,
      [rollNo]: !prev[rollNo]
    }));
  };

  const generatePDF = () => {
    try {
      const doc = new jsPDF();
      
      const totalStudents = students.length;
      const presentCount = students.filter(s => attendance[s.rollNo]).length;
      const absentCount = totalStudents - presentCount;
      const percentage = ((presentCount / totalStudents) * 100).toFixed(2);

      // Header
      doc.setFontSize(18);
      doc.setFont("helvetica", "bold");
      doc.text("3rd year B section", 105, 20, { align: "center" });

      doc.setFontSize(12);
      doc.setFont("helvetica", "normal");
      doc.text(`Date: ${dateStr}`, 14, 35);

      // Table
      const tableData = students.map(student => [
        student.rollNo,
        student.name,
        attendance[student.rollNo] ? 'PRESENT' : 'ABSENT'
      ]);

      autoTable(doc, {
        startY: 45,
        head: [['Roll No.', 'Student Name', 'Status']],
        body: tableData,
        theme: 'grid',
        styles: { fontSize: 11, cellPadding: 3 },
        headStyles: { fillColor: [37, 99, 235], textColor: 255 },
        didParseCell: function (data) {
          if (data.section === 'body' && data.column.index === 2) {
            if (data.cell.raw === 'PRESENT') {
              data.cell.styles.textColor = [22, 163, 74];
            } else if (data.cell.raw === 'ABSENT') {
              data.cell.styles.textColor = [220, 38, 38];
              data.cell.styles.fontStyle = 'bold';
            }
          }
        }
      });

      // Summary at the bottom
      const finalY = (doc as any).lastAutoTable.finalY || 45;
      
      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.text(`Total Students: ${totalStudents}`, 14, finalY + 15);
      doc.text(`Present: ${presentCount}`, 14, finalY + 23);
      doc.text(`Absent: ${absentCount}`, 14, finalY + 31);
      doc.text(`Attendance: ${percentage}%`, 14, finalY + 39);

      // Save
      const filenameDate = dateStr.replace(/\s+/g, '-');
      doc.save(`Attendance_${filenameDate}.pdf`);

      setMessage({ text: 'Attendance PDF downloaded successfully.', type: 'success' });
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      console.error(error);
      setMessage({ text: 'Unable to generate PDF. Please try again.', type: 'error' });
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const presentCount = Object.values(attendance).filter(Boolean).length;
  const totalStudents = students.length;
  const absentCount = totalStudents - presentCount;

  return (
    <div className="min-h-screen bg-[#000000] text-[#EDEDED] font-sans selection:bg-[#333] pb-32">
      {/* Sleek Top Navigation */}
      <nav className="bg-[#000000]/80 backdrop-blur-xl border-b border-[#222] sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-gray-700 to-gray-400 p-[1px] shadow-sm">
              <div className="w-full h-full bg-[#000] rounded-full flex items-center justify-center font-bold text-sm text-[#EDEDED]">
                3B
              </div>
            </div>
            <h1 className="text-[15px] font-medium tracking-tight text-[#EDEDED]">3rd year B section</h1>
          </div>
          <div className="flex items-center">
            <div className="text-[13px] font-medium text-[#888] bg-[#111] px-3 py-1 rounded-full border border-[#222]">
              {dateStr}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 md:px-6 mt-8">
        
        {/* Messages */}
        {message && (
          <div className={`mb-6 p-4 rounded-xl backdrop-blur-md border ${message.type === 'success' ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-red-500/10 border-red-500/20 text-red-400'} text-sm font-medium flex items-center justify-center shadow-lg transition-all`}>
            {message.text}
          </div>
        )}

        {/* Minimalist Student Table */}
        <div className="bg-[#0A0A0A] rounded-2xl border border-[#222] overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#111] border-b border-[#222]">
                  <th className="py-3 px-6 text-[11px] font-semibold text-[#888] uppercase tracking-widest w-24">Roll No</th>
                  <th className="py-3 px-6 text-[11px] font-semibold text-[#888] uppercase tracking-widest">Student Name</th>
                  <th className="py-3 px-6 text-[11px] font-semibold text-[#888] uppercase tracking-widest text-right md:text-center w-32 md:w-48">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#222]">
                {students.map(student => {
                  const isPresent = attendance[student.rollNo] ?? true;
                  return (
                    <tr key={student.rollNo} className="hover:bg-[#111] transition-colors group">
                      <td className="py-3.5 px-6 text-[13px] font-medium text-[#666]">
                        {student.rollNo}
                      </td>
                      <td className="py-3.5 px-6 text-[14px] font-medium text-[#EDEDED]">
                        {student.name}
                      </td>
                      <td className="py-3.5 px-6 text-right md:text-center">
                        <button
                          onClick={() => toggleAttendance(student.rollNo)}
                          className={`inline-flex items-center justify-center px-4 py-1.5 rounded-full text-[12px] font-semibold tracking-wide min-w-[90px] transition-all border ${
                            isPresent 
                              ? 'bg-[#EDEDED] border-[#EDEDED] text-[#000] shadow-[0_0_15px_rgba(255,255,255,0.1)]' 
                              : 'bg-transparent border-[#444] text-[#888] hover:border-[#666] hover:text-[#AAA]'
                          }`}
                        >
                          {isPresent ? 'Present' : 'Absent'}
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

      </main>

      {/* Floating Bottom Action Bar */}
      <div className="fixed bottom-6 left-0 right-0 px-4 z-40 pointer-events-none">
        <div className="max-w-3xl mx-auto bg-[#111]/90 backdrop-blur-xl border border-[#333] p-2 rounded-2xl shadow-[0_20px_40px_rgba(0,0,0,0.8)] pointer-events-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-6 px-4 py-2 text-[13px]">
            <div className="flex flex-col items-center">
              <span className="text-[#666] font-medium mb-0.5">Total</span>
              <span className="font-semibold text-[#EDEDED]">{totalStudents}</span>
            </div>
            <div className="w-[1px] h-8 bg-[#333]"></div>
            <div className="flex flex-col items-center">
              <span className="text-[#666] font-medium mb-0.5">Present</span>
              <span className="font-semibold text-[#EDEDED]">{presentCount}</span>
            </div>
            <div className="w-[1px] h-8 bg-[#333]"></div>
            <div className="flex flex-col items-center">
              <span className="text-[#666] font-medium mb-0.5">Absent</span>
              <span className="font-semibold text-[#888]">{absentCount}</span>
            </div>
          </div>
          
          <button
            onClick={generatePDF}
            className="w-full md:w-auto px-8 py-3 bg-[#EDEDED] hover:bg-white text-[#000] text-[14px] font-semibold rounded-xl shadow-[0_0_20px_rgba(255,255,255,0.1)] transition-all focus:outline-none focus:ring-2 focus:ring-[#EDEDED] focus:ring-offset-2 focus:ring-offset-[#000]"
          >
            Download PDF
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
