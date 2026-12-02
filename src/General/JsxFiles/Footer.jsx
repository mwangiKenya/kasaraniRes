import React from "react";
import { FaPhone, FaEnvelope, FaMapMarkerAlt, FaFacebook, FaTwitter, FaInstagram } from "react-icons/fa";

function Footer() {
    return(
        <>
             <footer className="footer">
      <div className="footer-container">

        {/* Company Summary */}
        <div className="footer-section">
          <h3>AquaLedger Ltd</h3>
          <p>
            AquaLedger provides scalable technology solutions
            for growing businesses, specializing in automated
            billing, custom software, and business analytics to 
            streamline operations and drive growth.
          </p>
        </div>

        {/* Quick Links */}
        <div className="footer-section">
          <h4>Quick Links</h4>
          <ul>
            <li><a href="#">About Us</a></li>
            <li><a href="#">Our Solutions</a></li>
            <li><a href="#">Contact Us</a></li>
          </ul>
        </div>

        {/* Our Services */}
        <div className="footer-section">
          <h4>Our Services</h4>
          <ul>
            <li>Automated Billing</li>
            
            <li>Custom Softwares</li>
            <li>Data Analytics</li>
            
          </ul>
        </div>

        {/* Contact Info */}
        <div className="footer-section">
          <h4>Contact Information</h4>
          <ul className="contact-info">
            <li><FaPhone /> +254 705 973 203</li>
            <li><FaEnvelope /> info@aqualedgerltd.co.ke</li>
            <li><FaMapMarkerAlt /> Kenya</li>
          </ul>

          <div className="social-icons">
            <a href="#"><FaFacebook /></a>
            <a href="#"><FaTwitter /></a>
            <a href="#"><FaInstagram /></a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} AquaLedger Ltd. All Rights Reserved.</p>
      </div>
    </footer>
        </>
    );
}

export default Footer;