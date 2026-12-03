import "./style2.css";

function Profilepage() {
  return (
    <div className="container">
      <div className="profile">
        <div className="image"><div className="profile-image"></div></div>
        <h1>Godgift Nsidibe Koffi</h1>
       </div>  

     <div className="main-container">
        <div className="pro-profession">
            <h3>My Profession</h3>
          <ul>
            <li>Graphic Design</li>
            <li>Frontend Webdevlopment</li>
            <li>Moltivational Speaker</li>
          </ul>
        </div>

        <div className="pro-profession">
            <h3>My Hubbies</h3>
            <ul>
                <li>Play football</li>
                <li>Play Basketball</li>
                <li>Read Moltivational Books</li>
                <li>Watch Movies</li>
                <li>Advice Friends</li>
            </ul>
        </div>

        <div className="pro-profession">
            <h3>My Likes</h3>
           <ul>
            <li>I like Rice</li>
            <li>I like Beans</li>
            <li>I like coding</li>
            <li>I like designing</li>
           </ul>
        </div>

        <div className="pro-profession">
            <h3>My Dislikes</h3>
           <ul>
            <li>I Dislike Laziness</li>
            <li>I Dislike Procastination</li>
            <li>I Dislike Dancing</li>
            <li>I Display Unseriousness</li>
           </ul>       
        </div>
     </div>
    </div>
  );
}

export default Profilepage;
