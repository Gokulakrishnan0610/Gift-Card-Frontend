// GiftCardEditor
import React, { useState, useRef, useEffect } from "react";
import html2canvas from "html2canvas";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./GiftCardEditor.css";

const EditableText = ({
  text,
  position,
  isEditing,
  onDoubleClick,
  onChange,
  onBlur,
  onPositionChange,
}) => {
  const textRef = useRef(null);
  const draggingRef = useRef(false);
  const offsetRef = useRef({ x: 0, y: 0 });
  const positionRef = useRef(position);
  const [isDragging, setIsDragging] = useState(false);
  const animationFrameRef = useRef(null);

  useEffect(() => {
    positionRef.current = position;
  }, [position]);

  const handleMouseDown = (e) => {
    if (isEditing) return;
    e.preventDefault();
    draggingRef.current = true;
    setIsDragging(true);
    const rect = textRef.current.getBoundingClientRect();
    offsetRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    document.body.style.userSelect = "none";
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  const handleMouseMove = (e) => {
    if (!draggingRef.current) return;
    const parentRect = textRef.current.parentElement.getBoundingClientRect();
    const newX =
      ((e.clientX - parentRect.left - offsetRef.current.x) / parentRect.width) *
      100;
    const newY =
      ((e.clientY - parentRect.top - offsetRef.current.y) / parentRect.height) *
      100;
    positionRef.current = {
      x: Math.max(0, Math.min(100, newX)),
      y: Math.max(0, Math.min(100, newY)),
    };
    if (!animationFrameRef.current)
      animationFrameRef.current = requestAnimationFrame(updatePositionStyle);
  };

  const updatePositionStyle = () => {
    if (textRef.current) {
      textRef.current.style.top = `${positionRef.current.y}%`;
      textRef.current.style.left = `${positionRef.current.x}%`;
    }
    animationFrameRef.current = null;
  };

  const handleMouseUp = () => {
    if (draggingRef.current) {
      draggingRef.current = false;
      setIsDragging(false);
      document.body.style.userSelect = "";
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
      onPositionChange && onPositionChange(positionRef.current);
    }
  };

  useEffect(() => {
    return () => {
      cancelAnimationFrame(animationFrameRef.current);
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, []);

  const style = {
    position: "absolute",
    top: `${position.y}%`,
    left: `${position.x}%`,
    transform: "translate(-50%, -50%)",
    fontSize: "22px",
    fontWeight: 600,
    padding: "4px 10px",
    borderRadius: "6px",
    cursor: isEditing ? "text" : "grab",
    color: "#000",
    background: isEditing ? "rgba(255,255,255,0.7)" : "transparent",
    border: isEditing ? "2px solid #FEF200" : "none",
    outline: "none",
    userSelect: "none",
    willChange: "top, left, transform",
    transition: isDragging ? "none" : "transform 0.1s ease",
  };

  const appliedStyle = isDragging
    ? {
      ...style,
      top: `${positionRef.current.y}%`,
      left: `${positionRef.current.x}%`,
    }
    : style;

  return isEditing ? (
    <input
      ref={textRef}
      type="text"
      value={text}
      onChange={onChange}
      onBlur={onBlur}
      autoFocus
      style={appliedStyle}
    />
  ) : (
    <div
      ref={textRef}
      style={appliedStyle}
      className="editable-text"
      onMouseDown={handleMouseDown}
      onDoubleClick={onDoubleClick}
    >
      {text}
    </div>
  );
};

const GiftCardEditor = ({ loggedInUser }) => {
  const [image, setImage] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [text, setText] = useState("Double-click to edit");
  const [position, setPosition] = useState({ x: 50, y: 50 });
  const [isEditing, setIsEditing] = useState(false);
  const [amounts, setAmounts] = useState([500, 1000, 1500, 2000]);
  const [selectedAmount, setSelectedAmount] = useState(null);
  const [customAmount, setCustomAmount] = useState("");
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [sender, setSender] = useState({ name: "", email: "", message: "" });
  const [recipient, setRecipient] = useState({ name: "", email: "" });
  const cardRef = useRef(null);
  const navigate = useNavigate();

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImage(URL.createObjectURL(file));
    }
  };

  const handleClick = (amt) => setSelectedAmount(amt);

  const generateGiftCardCode = () => {
    const code =
      "GC-" + Math.random().toString(36).substring(2, 10).toUpperCase();
    const expiry = new Date();
    expiry.setMonth(expiry.getMonth() + 6);
    return { code, expiry: expiry.toISOString().split("T")[0] };
  };

  const handleContinue = async () => {
    if (!imageFile) return alert("Please upload an image.");
    if (!selectedAmount && !customAmount)
      return alert("Select or enter amount.");
    if (!sender.name || !sender.email) return alert("Enter all sender details.");
    if (!recipient.name || !recipient.email)
      return alert("Enter all recipient details.");

    const { code, expiry } = generateGiftCardCode();
    const finalAmount = selectedAmount || Number(customAmount);

    const formData = new FormData();
    formData.append("image", imageFile);
    formData.append("text", text);
    formData.append("textPosition", JSON.stringify(position));
    formData.append("amount", finalAmount);
    formData.append("giftCardCode", code);
    formData.append("expiryDate", expiry);
    formData.append("senderName", sender.name);
    formData.append("senderEmail", sender.email);
    formData.append("senderMessage", sender.message);
    formData.append("recipientName", recipient.name);
    formData.append("recipientEmail", recipient.email);
    formData.append("userId", loggedInUser._id);

    try {
      const { data } = await axios.post("/api/gift-cards", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      navigate(
        `/payment?giftCardId=${data.data._id}&giftCardCode=${data.data.giftCardCode}&amount=${finalAmount}&expiryDate=${expiry}&userId=${loggedInUser._id}`
      );
    } catch (err) {
      console.error(err);
      alert("Failed to create gift card.");
    }
  };

  return (
    <div className="gift-card-container">
      <div className="gift-card-layout">
        {/* Left side: Image & canvas */}
        <div className="gift-card-left">
          <div className="gift-card-canvas" ref={cardRef}>
            {image ? (
              <img src={image} alt="Gift card" className="gift-bg" />
            ) : (
              <div className="placeholder">Upload your image</div>
            )}
            <EditableText
              text={text}
              position={position}
              isEditing={isEditing}
              onDoubleClick={() => setIsEditing(true)}
              onChange={(e) => setText(e.target.value)}
              onBlur={() => setIsEditing(false)}
              onPositionChange={setPosition}
            />
          </div>
          <input type="file" accept="image/*" onChange={handleFileChange} />
        </div>

        {/* Right side: Form */}
        <div className="gift-card-right">
          <h3>Gift Amount</h3>
          <div className="amount-container">
            <div className="amount-options">
              {amounts.map((amt) => (
                <p
                  key={amt}
                  onClick={() => handleClick(amt)}
                  className={selectedAmount === amt ? "active" : ""}
                >
                  ₹{amt}
                </p>
              ))}
            </div>
            {!showCustomInput ? (
              <button
                className="custom-btn"
                onClick={() => {
                  setCustomAmount("");
                  setShowCustomInput(true);
                }}
              >
                Custom
              </button>
            ) : (
              <div className="custom-input-container">
                <input
                  type="number"
                  placeholder="Enter amount"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                />
                <div className="custom-buttons">
                  <button
                    onClick={() => {
                      if (customAmount) {
                        const num = Number(customAmount);
                        if (!amounts.includes(num)) setAmounts([...amounts, num]);
                        handleClick(Number(customAmount));
                        setShowCustomInput(false);
                      }
                    }}
                  >
                    Add
                  </button>
                  <button onClick={() => setShowCustomInput(false)}>X</button>
                </div>
              </div>
            )}
          </div>

          <h3>Sender</h3>
          <input
            placeholder="Name"
            value={sender.name}
            onChange={(e) => setSender({ ...sender, name: e.target.value })}
          />
          <input
            placeholder="Email"
            value={sender.email}
            onChange={(e) => setSender({ ...sender, email: e.target.value })}
          />
          <input
            placeholder="Message"
            value={sender.message}
            onChange={(e) => setSender({ ...sender, message: e.target.value })}
          />

          <h3>Recipient</h3>
          <input
            placeholder="Name"
            value={recipient.name}
            onChange={(e) => setRecipient({ ...recipient, name: e.target.value })}
          />
          <input
            placeholder="Email"
            value={recipient.email}
            onChange={(e) => setRecipient({ ...recipient, email: e.target.value })}
          />

          <button onClick={handleContinue} className="continue-btn">
            Continue
          </button>
        </div>
      </div>
    </div>
  );
};

export default GiftCardEditor;

