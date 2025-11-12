// AuthModal
import React, { useState } from "react";
import axios from "axios";
import "./AuthModal.css";

const AuthModal = ({ show, onClose, onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = isLogin ? "http://localhost:5000/api/auth/login" : "http://localhost:5000/api/auth/register";
      const { data } = await axios.post(url, formData);
      localStorage.setItem("userInfo", JSON.stringify(data));
      onLogin(data);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  if (!show) return null;

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <h2>{isLogin ? "Login" : "Sign Up"}</h2>
        {error && <p className="error">{error}</p>}
        <form onSubmit={handleSubmit}>
          {!isLogin && <input type="text" placeholder="Name" name="name" onChange={handleChange} required />}
          <input type="email" placeholder="Email" name="email" onChange={handleChange} required />
          <input type="password" placeholder="Password" name="password" onChange={handleChange} required />
          <button type="submit">{isLogin ? "Login" : "Sign Up"}</button>
        </form>
        <p onClick={() => setIsLogin(!isLogin)}>{isLogin ? "Create an account" : "Already have an account?"}</p>
        <button className="close-btn" onClick={onClose}>X</button>
      </div>
    </div>
  );
};

export default AuthModal;
