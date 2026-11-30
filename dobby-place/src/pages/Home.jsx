
import { Link } from "react-router-dom";

function Home() {
  return (
    <main className="home-editorial">
      <section className="home-hero">

        <div className="home-content">
          <p className="home-kicker">
            ESTILO · MOVIMIENTO · COMUNIDAD
          </p>

          <h1>
            ROPA QUE TE
            <span> ACOMPAÑA.</span>
          </h1>

          <p className="home-description">
            Prendas cómodas y con estilo para pasear,
            entrenar y disfrutar junto a tu mascota.
            Compra, vende y descubre.
          </p>

          <div className="home-buttons">
            <Link to="/explorar" className="home-primary">
              EXPLORAR PRENDAS
              <span aria-hidden="true">↗</span>
            </Link>

            <Link to="/registro" className="home-secondary">
              CREAR CUENTA
            </Link>
          </div>

          <p className="home-signature">
            DOBBY PLACE — IQUIQUE, CHILE
          </p>
        </div>

        <div className="home-image">
          <img
            src="/assets/dobby-hero.png"
            alt="Dobby, un perro salchicha, corriendo por
            las dunas de Iquique junto a su familia"
          />
        </div>

      </section>
    </main>
  );
}

export default Home;
