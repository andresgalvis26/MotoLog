import React from 'react';
import { Bike, HeartPulse } from 'lucide-react';

function Footer() {
  return (
    <footer className="site-footer">
      <span>
        <strong>MotoLog</strong> · bitácora de tu moto · v1.2.1
      </span>
      <div className="site-footer-right">
        <span className="footer-tag">
          <Bike className="h-3.5 w-3.5" />
          Flota, documentos y taller
        </span>
        <span className="footer-tag">
          <HeartPulse className="h-3.5 w-3.5" />
          Hecho por <strong>Andrés Galvis</strong>
        </span>
        <span>&copy; {new Date().getFullYear()}</span>
      </div>
    </footer>
  );
}

export default Footer;
