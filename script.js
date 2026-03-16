// script.js — full functionality: PDF generation, dark mode, counters, copy, clear, filename

document.addEventListener('DOMContentLoaded', () => {
  // DOM elements
  const textarea = document.getElementById('textInput');
  const charSpan = document.getElementById('charCount');
  const wordSpan = document.getElementById('wordCount');
  const clearBtn = document.getElementById('clearTextBtn');
  const copyBtn = document.getElementById('copyTextBtn');
  const generateBtn = document.getElementById('generatePdfBtn');
  const downloadLink = document.getElementById('downloadLink');
  const orientationSelect = document.getElementById('orientation');
  const fontSizeSelect = document.getElementById('fontSize');
  const pdfTitleInput = document.getElementById('pdfTitle');
  const filenameInput = document.getElementById('filename');
  const darkToggle = document.getElementById('darkModeToggle');
  
  // --- live counters (char & word) ---
  function updateCounts() {
    const text = textarea.value;
    const charCount = text.length;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    charSpan.textContent = `${charCount} character${charCount !== 1 ? 's' : ''}`;
    wordSpan.textContent = `${words} word${words !== 1 ? 's' : ''}`;
  }
  
  textarea.addEventListener('input', updateCounts);
  updateCounts(); // initial
  
  // --- clear button ---
  clearBtn.addEventListener('click', () => {
    textarea.value = '';
    updateCounts();
    // hide download link if any
    downloadLink.style.display = 'none';
  });
  
  // --- copy button ---
  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(textarea.value);
      alert('✅ Text copied to clipboard!');
    } catch (err) {
      alert('❌ Could not copy text.');
    }
  });
  
  // --- dark mode toggle ---
  darkToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark');
    // update emoji
    if (document.body.classList.contains('dark')) {
      darkToggle.textContent = '☀️';
    } else {
      darkToggle.textContent = '🌙';
    }
  });
  
  // --- generate PDF (using jsPDF) ---
  generateBtn.addEventListener('click', () => {
    const text = textarea.value.trim();
    if (!text) {
      alert('Please enter some text before generating PDF.');
      return;
    }
    
    const orientation = orientationSelect.value; // 'portrait' or 'landscape'
    const fontSize = parseInt(fontSizeSelect.value, 10);
    const pdfTitle = pdfTitleInput.value.trim() || 'TextCraft Document';
    const customFilename = filenameInput.value.trim() || 'textcraft';
    
    // Initialize jsPDF
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({
      orientation: orientation,
      unit: 'pt',
      format: 'a4'
    });
    
    // set metadata title
    doc.setProperties({
      title: pdfTitle,
      subject: 'Text to PDF conversion',
      creator: 'TextCraft'
    });
    
    // basic styling
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(fontSize);
    
    // margins and available width
    const margin = 50; // points
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const maxWidth = pageWidth - 2 * margin;
    
    // title (optional) - bigger
    doc.setFontSize(fontSize + 4);
    doc.setFont('helvetica', 'bold');
    doc.text(pdfTitle, margin, margin);
    doc.setFontSize(fontSize);
    doc.setFont('helvetica', 'normal');
    
    let yPos = margin + 30; // after title spacing
    
    // split text into lines that fit width
    const lines = doc.splitTextToSize(text, maxWidth);
    
    // iterate and add new pages if needed
    for (let i = 0; i < lines.length; i++) {
      // check if need new page (if y near bottom)
      if (yPos > pageHeight - margin) {
        doc.addPage();
        yPos = margin; // reset top margin for new page
        // optionally re-print title? Not needed, just continue
      }
      doc.text(lines[i], margin, yPos);
      yPos += fontSize * 1.4; // line height approx
    }
    
    // generate pdf as blob and create download link
    const pdfBlob = doc.output('blob');
    const url = URL.createObjectURL(pdfBlob);
    downloadLink.href = url;
    downloadLink.download = `${customFilename}.pdf`;
    downloadLink.style.display = 'inline-flex';
    downloadLink.textContent = `📥 Download ${customFilename}.pdf`;
    
    // optional: auto-trigger? we show download button for user to click
    // also clean up object URL later if needed (on click browser uses it)
  });
  
  // optional: ensure the download link revokes object URL after download (good practice)
  downloadLink.addEventListener('click', function() {
    setTimeout(() => {
      URL.revokeObjectURL(downloadLink.href);
      downloadLink.style.display = 'none'; // hide after download? personal preference
    }, 100);
  });
  
  // extra polish: hide download link if text changes or clear
  textarea.addEventListener('input', () => {
    downloadLink.style.display = 'none';
  });
  
  orientationSelect.addEventListener('change', () => downloadLink.style.display = 'none');
  fontSizeSelect.addEventListener('change', () => downloadLink.style.display = 'none');
  
  // default dark mode? (optional: set based on system, but we start light)
  // to start with system preference, could check, but we keep simple.
});