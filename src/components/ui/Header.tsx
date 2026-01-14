import "../../styles/Header.css";

const Header = () => {
  return (
    <div className="header">
      <img
        src="/svgs/noir_lg.svg"
        className="logo-img"
        alt=""
        width={194}
        height={66}
      />

      <div className="status">
        <div className="dot"></div>
        <p>Active</p>
      </div>
    </div>
  );
};

export default Header;
