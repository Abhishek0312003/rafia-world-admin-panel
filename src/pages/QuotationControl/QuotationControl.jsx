import React, { useEffect, useState } from "react";
import { fetchAllQueriesControl } from "../../features/AllQueriesControlApi/allQueriesControl.service";
import { uploadQuotationAgainstQuery } from "../../features/quotationAgainstQuery.service";
import { FiUpload, FiFile, FiX, FiCheck, FiPaperclip, FiLoader } from "react-icons/fi";
import { AiOutlineFilePdf } from "react-icons/ai";
import { RiCloseCircleLine } from "react-icons/ri";

const FIXED_CATEGORIES = [
  "FABRIC",
  "PP WOVEN BAGS",
  "JUMBO BAGS",
  "CARRY BAGS",
  "TARPAULIN",
  "LINER",
  "THREAD",
  "COLOUR",
  "CHEMICAL",
  "STEREO"
];

function QuotationControl() {
  const [activeCategory, setActiveCategory] = useState("FABRIC");
  const [allQueries, setAllQueries] = useState([]);
  const [loading, setLoading] = useState(true);

  /* ============================
     MODAL & UPLOAD STATES
  ============================ */
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedQueryId, setSelectedQueryId] = useState("");
  const [files, setFiles] = useState([]);
  const [notes, setNotes] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [uploadProgress, setUploadProgress] = useState({});

  useEffect(() => {
    const loadQueries = async () => {
      try {
        setLoading(true);
        const data = await fetchAllQueriesControl();
        setAllQueries(data);
      } catch (err) {
        console.error("Failed to load queries", err);
        setError("Could not load queries. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    loadQueries();
  }, []);

  const filteredQueries = allQueries.filter(
    (q) => q.CategoryName === activeCategory
  );

  /* ============================
     FILE HANDLERS
  ============================ */
  const handleFilesChange = (e) => {
    const selected = Array.from(e.target.files);

    // Check for non-PDF files
    const invalidFiles = selected.filter(
      (f) => !f.type.includes("pdf") && !f.name.toLowerCase().endsWith(".pdf")
    );
    
    if (invalidFiles.length > 0) {
      setError(`Only PDF files are allowed. Found ${invalidFiles.length} file(s) that are not PDF.`);
      return;
    }

    // Check for duplicate file names
    const existingNames = files.map(f => f.name);
    const duplicates = selected.filter(f => existingNames.includes(f.name));
    if (duplicates.length > 0) {
      setError(`File "${duplicates[0].name}" is already selected.`);
      return;
    }

    const newFiles = [...files, ...selected];
    const newNotes = [...notes, ...new Array(selected.length).fill("")];
    
    setFiles(newFiles);
    setNotes(newNotes);
    setError("");
  };

  const handleNoteChange = (index, value) => {
    const updated = [...notes];
    updated[index] = value;
    setNotes(updated);
  };

  const removeFile = (index) => {
    const newFiles = files.filter((_, i) => i !== index);
    const newNotes = notes.filter((_, i) => i !== index);
    setFiles(newFiles);
    setNotes(newNotes);
  };

  /* ============================
     SIMULATED UPLOAD PROGRESS
  ============================ */
  const simulateUploadProgress = () => {
    const newProgress = {};
    files.forEach((file, index) => {
      newProgress[index] = 0;
      
      // Simulate progress updates
      const interval = setInterval(() => {
        setUploadProgress(prev => {
          const current = prev[index] || 0;
          const increment = Math.floor(Math.random() * 15) + 5;
          const newValue = Math.min(current + increment, 95);
          
          if (newValue >= 95) {
            clearInterval(interval);
          }
          
          return { ...prev, [index]: newValue };
        });
      }, 200);
    });
    
    setUploadProgress(newProgress);
  };

  /* ============================
     SUBMIT HANDLER
  ============================ */
  const handleSubmit = async () => {
    setError("");

    if (!selectedQueryId) {
      setError("Please select a query first.");
      return;
    }

    if (files.length === 0) {
      setError("Please add at least one PDF file.");
      return;
    }

    const emptyNotes = notes.filter(n => !n || !n.trim());
    if (emptyNotes.length > 0) {
      setError("Please add a description for each document.");
      return;
    }

    try {
      setSubmitting(true);
      simulateUploadProgress();

      const formData = new FormData();
      formData.append("queriesControlId", selectedQueryId);

      files.forEach((file) => {
        formData.append("files", file);
      });

      notes.forEach((note) => {
        formData.append("pdf_notes", note);
      });

      await uploadQuotationAgainstQuery(formData);

      // Complete all uploads
      const completedProgress = {};
      files.forEach((_, index) => {
        completedProgress[index] = 100;
      });
      setUploadProgress(completedProgress);

      // Brief delay to show completion
      await new Promise(resolve => setTimeout(resolve, 500));

      /* RESET & CLOSE */
      setShowUploadModal(false);
      setSelectedQueryId("");
      setFiles([]);
      setNotes([]);
      setUploadProgress({});
      
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Could not upload quotation. Please check your connection and try again."
      );
      setUploadProgress({});
    } finally {
      setSubmitting(false);
    }
  };

  /* ============================
     RESET MODAL
  ============================ */
  const handleCloseModal = () => {
    setShowUploadModal(false);
    setSelectedQueryId("");
    setFiles([]);
    setNotes([]);
    setError("");
    setUploadProgress({});
  };

  return (
    <div
      style={{
        background: "linear-gradient(135deg, #f8f5f0 0%, #f0ebe3 100%)",
        minHeight: "100vh",
        padding: "24px",
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
      }}
    >
      {/* ============================
         HEADER SECTION
      ============================ */}
      <div style={{ marginBottom: "30px" }}>
        <h1 style={{ 
          color: "#2c1810", 
          marginBottom: "16px",
          fontSize: "28px",
          fontWeight: "600"
        }}>
          Quotation Management
        </h1>
        <p
  style={{
    color: "#444",
    fontSize: "15px",
    marginBottom: "20px",
    fontWeight: 500
  }}
>
  Upload and manage <strong>quotations</strong> for customer queries.  
  All uploaded quotations appear <strong>directly inside the selected query details under Query-control subsection</strong> for quick review and action.
</p>


        {/* UPLOAD BUTTON */}
        <button
          onClick={() => setShowUploadModal(true)}
          style={{
            padding: "12px 24px",
            borderRadius: "8px",
            border: "none",
            background: "linear-gradient(135deg, #8b5a2b 0%, #6d4519 100%)",
            color: "#fff",
            fontWeight: "600",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            fontSize: "15px",
            transition: "all 0.2s ease",
            boxShadow: "0 2px 8px rgba(139, 90, 43, 0.2)"
          }}
          onMouseOver={(e) => e.currentTarget.style.transform = "translateY(-2px)"}
          onMouseOut={(e) => e.currentTarget.style.transform = "translateY(0)"}
        >
          <FiUpload size={18} />
          Upload New Quotation
        </button>
      </div>

      {/* ============================
         UPLOAD MODAL
      ============================ */}
      {showUploadModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.6)",
            backdropFilter: "blur(8px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "20px"
          }}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: "16px",
              padding: "30px",
              width: "100%",
              maxWidth: "700px",
              maxHeight: "90vh",
              overflowY: "auto",
              boxShadow: "0 20px 60px rgba(0,0,0,0.3)"
            }}
          >
            {/* MODAL HEADER */}
            <div style={{ 
              display: "flex", 
              justifyContent: "space-between", 
              alignItems: "center",
              marginBottom: "24px"
            }}>
              <h3 style={{ 
                margin: 0, 
                fontSize: "22px", 
                color: "#2c1810",
                fontWeight: "600"
              }}>
                Upload Quotation Documents
              </h3>
              <button
                onClick={handleCloseModal}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "24px",
                  cursor: "pointer",
                  color: "#999",
                  padding: "4px",
                  borderRadius: "50%",
                  transition: "all 0.2s ease"
                }}
                onMouseOver={(e) => e.currentTarget.style.color = "#ff4444"}
                onMouseOut={(e) => e.currentTarget.style.color = "#999"}
              >
                <RiCloseCircleLine />
              </button>
            </div>

            {/* ERROR MESSAGE */}
            {error && (
              <div style={{ 
                background: "#ffeaea", 
                color: "#d32f2f", 
                padding: "12px 16px", 
                borderRadius: "8px",
                marginBottom: "20px",
                display: "flex",
                alignItems: "center",
                gap: "10px",
                fontSize: "14px"
              }}>
                <RiCloseCircleLine size={20} />
                {error}
              </div>
            )}

            {/* STEP 1: SELECT QUERY */}
            <div style={{ marginBottom: "28px" }}>
              <label style={{ 
                display: "block", 
                marginBottom: "10px", 
                color: "#2c1810",
                fontWeight: "500",
                fontSize: "15px"
              }}>
                Select Query
              </label>
              <select
                value={selectedQueryId}
                onChange={(e) => {
                  setSelectedQueryId(e.target.value);
                  setError("");
                }}
                disabled={submitting}
                style={{ 
                  width: "100%", 
                  padding: "12px 16px", 
                  borderRadius: "8px",
                  border: "1px solid #ddd",
                  background: "#fff",
                  fontSize: "15px",
                  color: "#333",
                  cursor: "pointer",
                  transition: "border 0.2s ease"
                }}
              >
                <option value="">Choose a query to upload quotation for...</option>
                {allQueries.map((q) => (
                  <option
                    key={q.queriesControlId}
                    value={q.queriesControlId}
                  >
                    {q.QueryPublicId} • {q.CategoryName} 
                  </option>
                ))}
              </select>
            </div>

            {/* STEP 2: UPLOAD FILES */}
            <div style={{ marginBottom: "28px" }}>
              <label style={{ 
                display: "block", 
                marginBottom: "10px", 
                color: "#2c1810",
                fontWeight: "500",
                fontSize: "15px"
              }}>
                Upload PDF Documents
              </label>
              
              {/* DRAG & DROP AREA */}
              <div
                onClick={() => document.getElementById("file-input").click()}
                style={{
                  border: "2px dashed #c7b299",
                  borderRadius: "12px",
                  padding: "40px 20px",
                  textAlign: "center",
                  cursor: "pointer",
                  background: "#faf8f5",
                  transition: "all 0.3s ease",
                  marginBottom: "20px"
                }}
                onMouseOver={(e) => e.currentTarget.style.background = "#f5f1ea"}
                onMouseOut={(e) => e.currentTarget.style.background = "#faf8f5"}
              >
                <FiUpload size={48} style={{ color: "#8b5a2b", marginBottom: "16px" }} />
                <p style={{ color: "#666", marginBottom: "8px" }}>
                  Click to select or drag and drop PDF files
                </p>
                <p style={{ color: "#999", fontSize: "13px" }}>
                  Maximum file size: 10MB • PDF format only
                </p>
              </div>

              <input
                id="file-input"
                type="file"
                accept=".pdf,application/pdf"
                multiple
                onChange={handleFilesChange}
                disabled={submitting}
                style={{ display: "none" }}
              />

              {/* FILE LIST */}
              {files.length > 0 && (
                <div style={{ marginTop: "20px" }}>
                  <p style={{ 
                    color: "#2c1810", 
                    marginBottom: "12px",
                    fontWeight: "500",
                    fontSize: "14px"
                  }}>
                    Selected Files ({files.length})
                  </p>
                  <div style={{ maxHeight: "300px", overflowY: "auto" }}>
                    {files.map((file, index) => (
                      <div
                        key={index}
                        style={{
                          background: "#faf8f5",
                          borderRadius: "8px",
                          padding: "16px",
                          marginBottom: "10px",
                          border: "1px solid #eee"
                        }}
                      >
                        {/* FILE HEADER */}
                        <div style={{ 
                          display: "flex", 
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginBottom: "12px"
                        }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                            <AiOutlineFilePdf size={24} color="#d32f2f" />
                            <div>
                              <p style={{ 
                                fontWeight: "500", 
                                color: "#2c1810",
                                fontSize: "14px",
                                marginBottom: "2px"
                              }}>
                                {file.name}
                              </p>
                              <p style={{ 
                                color: "#666", 
                                fontSize: "12px" 
                              }}>
                                {(file.size / 1024 / 1024).toFixed(2)} MB
                              </p>
                            </div>
                          </div>
                          {!submitting && (
                            <button
                              onClick={() => removeFile(index)}
                              style={{
                                background: "none",
                                border: "none",
                                color: "#999",
                                cursor: "pointer",
                                padding: "4px",
                                fontSize: "18px"
                              }}
                            >
                              <FiX />
                            </button>
                          )}
                        </div>

                        {/* UPLOAD PROGRESS */}
                        {uploadProgress[index] !== undefined && (
                          <div style={{ marginBottom: "12px" }}>
                            <div style={{ 
                              display: "flex", 
                              justifyContent: "space-between",
                              marginBottom: "4px"
                            }}>
                              <span style={{ fontSize: "12px", color: "#666" }}>
                                {uploadProgress[index] === 100 ? "Uploaded" : "Uploading..."}
                              </span>
                              <span style={{ fontSize: "12px", color: "#666" }}>
                                {uploadProgress[index]}%
                              </span>
                            </div>
                            <div style={{
                              height: "6px",
                              background: "#eee",
                              borderRadius: "3px",
                              overflow: "hidden"
                            }}>
                              <div style={{
                                width: `${uploadProgress[index]}%`,
                                height: "100%",
                                background: uploadProgress[index] === 100 ? "#4CAF50" : "#8b5a2b",
                                transition: "width 0.3s ease, background 0.3s ease"
                              }} />
                            </div>
                          </div>
                        )}

                        {/* NOTE INPUT */}
                        <input
                          placeholder={`Add description for ${file.name}`}
                          value={notes[index] || ""}
                          onChange={(e) => handleNoteChange(index, e.target.value)}
                          disabled={submitting}
                          style={{
                            width: "100%",
                            padding: "10px 12px",
                            borderRadius: "6px",
                            border: "1px solid #ddd",
                            fontSize: "14px",
                            background: submitting ? "#f9f9f9" : "#fff"
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* ACTION BUTTONS */}
            <div style={{ 
              display: "flex", 
              justifyContent: "flex-end", 
              gap: "12px",
              marginTop: "32px",
              paddingTop: "20px",
              borderTop: "1px solid #eee"
            }}>
              <button
                onClick={handleCloseModal}
                disabled={submitting}
                style={{
                  padding: "12px 24px",
                  borderRadius: "8px",
                  border: "1px solid #ddd",
                  background: "#fff",
                  color: "#666",
                  fontWeight: "500",
                  cursor: submitting ? "not-allowed" : "pointer",
                  fontSize: "14px",
                  transition: "all 0.2s ease",
                  opacity: submitting ? 0.6 : 1
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting || files.length === 0 || !selectedQueryId}
                style={{
                  padding: "12px 28px",
                  borderRadius: "8px",
                  border: "none",
                  background: submitting 
                    ? "#c7b299" 
                    : "linear-gradient(135deg, #8b5a2b 0%, #6d4519 100%)",
                  color: "#fff",
                  fontWeight: "600",
                  cursor: (submitting || files.length === 0 || !selectedQueryId) 
                    ? "not-allowed" 
                    : "pointer",
                  fontSize: "14px",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  transition: "all 0.2s ease",
                  opacity: (files.length === 0 || !selectedQueryId) ? 0.6 : 1
                }}
              >
                {submitting ? (
                  <>
                    <FiLoader className="spin" style={{ animation: "spin 1s linear infinite" }} />
                    Uploading...
                  </>
                ) : (
                  <>
                    <FiUpload />
                    Upload Quotation
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================
         CATEGORY NAVIGATION
      ============================ */}
      <div style={{ 
        marginBottom: "30px",
        paddingBottom: "20px",
        borderBottom: "1px solid #eee"
      }}>
        <p style={{ 
          color: "#666", 
          marginBottom: "12px",
          fontSize: "14px"
        }}>
          Browse by Category
        </p>
        <div style={{ 
          display: "flex", 
          gap: "8px", 
          flexWrap: "wrap" 
        }}>
          {FIXED_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              style={{
                padding: "8px 20px",
                borderRadius: "20px",
                border: "none",
                background: activeCategory === cat 
                  ? "linear-gradient(135deg, #8b5a2b 0%, #6d4519 100%)" 
                  : "#f3e9df",
                color: activeCategory === cat ? "#fff" : "#6d4519",
                fontWeight: "500",
                cursor: "pointer",
                fontSize: "14px",
                transition: "all 0.2s ease",
                boxShadow: activeCategory === cat 
                  ? "0 4px 12px rgba(139, 90, 43, 0.3)" 
                  : "none"
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* ============================
         QUERIES LIST
      ============================ */}
      <div>
        <h3 style={{ 
          color: "#2c1810", 
          marginBottom: "20px",
          fontSize: "20px",
          fontWeight: "600"
        }}>
          {activeCategory} Queries
          <span style={{ 
            fontSize: "14px", 
            fontWeight: "normal", 
            color: "#666",
            marginLeft: "8px"
          }}>
            ({filteredQueries.length} found)
          </span>
        </h3>

        {loading ? (
          <div style={{ 
            textAlign: "center", 
            padding: "60px 20px",
            color: "#666"
          }}>
            <FiLoader className="spin" style={{ 
              fontSize: "32px", 
              marginBottom: "16px",
              animation: "spin 1s linear infinite"
            }} />
            <p>Loading queries...</p>
          </div>
        ) : filteredQueries.length === 0 ? (
          <div style={{ 
            textAlign: "center", 
            padding: "60px 20px",
            background: "#faf8f5",
            borderRadius: "12px",
            color: "#666"
          }}>
            <FiFile size={48} style={{ marginBottom: "16px", color: "#c7b299" }} />
            <p>No queries found in this category.</p>
            <p style={{ fontSize: "14px", marginTop: "8px" }}>
              Try selecting a different category or check back later.
            </p>
          </div>
        ) : (
          <div style={{ display: "grid", gap: "12px" }}>
            {filteredQueries.map((q) => (
              <div
                key={q.queriesControlId}
                style={{
                  background: "#fff",
                  padding: "20px",
                  borderRadius: "12px",
                  border: "1px solid #eee",
                  transition: "all 0.2s ease",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.04)"
                }}
                onMouseOver={(e) => e.currentTarget.style.boxShadow = "0 4px 16px rgba(0,0,0,0.08)"}
                onMouseOut={(e) => e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.04)"}
              >
                <div style={{ 
                  display: "flex", 
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  marginBottom: "12px"
                }}>
                  <div>
                    <strong style={{ 
                      color: "#2c1810", 
                      fontSize: "16px",
                      display: "block",
                      marginBottom: "4px"
                    }}>
                      {q.QueryPublicId}
                    </strong>
                    <div style={{ 
                      display: "flex", 
                      alignItems: "center", 
                      gap: "8px",
                      fontSize: "14px",
                      color: "#666"
                    }}>
                      <span style={{
                        background: "#f3e9df",
                        color: "#6d4519",
                        padding: "2px 10px",
                        borderRadius: "12px",
                        fontSize: "12px",
                        fontWeight: "500"
                      }}>
                        {q.CategoryName}
                      </span>
                      {q.CompanyName && (
                        <>
                          <span style={{ color: "#999" }}>•</span>
                          <span>{q.CompanyName}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedQueryId(q.queriesControlId);
                      setShowUploadModal(true);
                    }}
                    style={{
                      background: "linear-gradient(135deg, #8b5a2b 0%, #6d4519 100%)",
                      color: "#fff",
                      border: "none",
                      padding: "8px 16px",
                      borderRadius: "6px",
                      fontSize: "13px",
                      fontWeight: "500",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      transition: "all 0.2s ease"
                    }}
                    onMouseOver={(e) => e.currentTarget.style.transform = "translateY(-2px)"}
                    onMouseOut={(e) => e.currentTarget.style.transform = "translateY(0)"}
                  >
                    <FiPaperclip size={14} />
                    Upload Quote
                  </button>
                </div>
                
                {q.ProductName && (
                  <p style={{ 
                    color: "#666", 
                    fontSize: "14px",
                    marginTop: "8px"
                  }}>
                    Product: {q.ProductName}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SPIN ANIMATION STYLE */}
      <style jsx="true">{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .spin {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </div>
  );
}

export default QuotationControl;