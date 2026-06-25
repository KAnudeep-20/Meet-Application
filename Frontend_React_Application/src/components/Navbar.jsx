import React from "react";
import {Link} from "react-router-dom";

export default function Navbar() {
    return (
        <ul className="menu-items">
            <li className="menu-item"><Link to="/" className="menu-link">Home</Link></li>
            <li className="menu-item"><Link to="/profile" className="menu-link">Profile</Link></li>
            <li className="menu-item"><Link to="/friends" className="menu-link">Friends</Link></li>
        </ul> 
    );
}