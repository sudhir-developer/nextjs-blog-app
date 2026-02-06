"use client";
import { Container, Typography, Button, Box, Grid } from '@mui/material';
import styled from "@emotion/styled";
import { useState, useRef, useEffect, useCallback } from 'react';
const StyledDiv = styled.div`
  .top_section {
    padding: 165px 0 100px;
    background: #0a0714 url(./hero_shadow.png);
    background-repeat: no-repeat;
    background-position: 90% 60%;
  }
  
  .netbg {
    background-image: url(./net2.png);
    background-position: 20px -2px;
    background-repeat: no-repeat;
  }
  .mql_outer {
    position: relative;
  }
  .mql_outer {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }
  .newHeading {
    color: #fff;
    font-size: 96px;
    text-align: center;
    font-style: normal;
    font-weight: 600;
    line-height: 125%;
    letter-spacing: -1.92px;
    margin-bottom: 28px;
  }
  .aroq {
    position: absolute;
    right: 110px;
    top: -67px;
  }
  .upaeroew {
    position: absolute;
    top: 45px;
    right: 215px;
    max-width: 85px !important;
  }
  .mql {
    position: absolute;
    right: 80px;
    top: -91px;
  }
  .mql img {
    max-width: 250px !important;
  }
  .top_sub_heading {
    color: #fff;
    text-align: center;
    font-size: 24px;
    font-style: normal;
    font-weight: 400;
    line-height: 160%;
  }
  .fullwidth {
    display: block;
  }
  .btn_container {
    text-align: center;
    margin-top: 20px;
  }
  .video_section {
    padding: 100px 0;
  }
  .videoo_box {
    width: 100%;
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
  }
  .video_box {
    width: 100%;
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
  }
  .video_box video {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .audio-control {
    position: relative;
    width: 100%;
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
  }
  .audio-control video {
    width: 100%;
    height: 100%;
    object-fit: cover;
  } 
  .muted {
    position: absolute;
    top: 0;
    right: 0;
    width: 50px;
    height: 50px;
  } 
  .muted .volume_off {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;   
  }
  .muted .volume_on {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;    
  }
  .volume_off, .volume_on {
    width: 50px;
    height: 50px;
    line-height: 50px;
    border-radius: 50%;
    color: #fff;
}
.top_video_section .muted {
    top: 20px;
    right: 20px;
}
 
    
  
    
`;

const HomeBanner = () => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [muted, setMuted] = useState(true);
  
    const handleVideoClick = () => {
      const video = videoRef.current;
      if (video) {
        video.muted = !video.muted;
        setMuted(video.muted);
      }
    };

  return (
    <StyledDiv>
      <Box className="top_section">
        <Container maxWidth="lg">
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 12 }}>
            <Box className="desktop_view">
            {/* <Box className="netbg">
               <Box className="mql_outer">
                  <Typography variant="h1" className="newHeading">AI Marketing Co-Pilot</Typography>
                  <Box className="aroq">
                     <img src="https://wyzard.ai/wp-content/themes/twentytwentyone/assets/images/curve_aerow.png" alt="aerow" className="upaeroew"/>
                  </Box>
                  <Box className="mql">
                     <img src="https://wyzard.ai/wp-content/themes/twentytwentyone/assets/images/mqlsql.png" alt="aerow"/>
                  </Box>
               </Box>
               <Typography className="top_sub_heading">
                  We transform your inbound marketing and accelerate <b>revenue</b> growth.
                  <span className="fullwidth"> Engage,
                     interact, and convert visitors with our relentless </span>AI agents, working 24X7.
               </Typography>
               </Box> */}
            </Box>
            <Box className="btn_container">
            <a href="#" className="newbtton">Contact</a>
            </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>
      <Box className="video_section">
        <Container maxWidth="lg">
            <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 12 }}>
                <Box className="borderContainer border-container" style={{background: "linear-gradient(150deg, rgb(108, 83, 237), rgb(30, 28, 65), rgb(30, 28, 65), rgb(30, 28, 65), rgb(30, 28, 65), rgb(30, 28, 65), rgb(108, 83, 237))"}}>
                    <Box className="glowing-box firstboxx">
                        <Box className="inerglow">
                            {/* <Box id="video_padding" className="audio-control videoo_box">
                                <Box className="video_box">
                                    <div style={{ position: 'relative', width: '100%' }}>
                                      <video
                                        ref={videoRef}
                                        muted={muted}
                                        autoPlay
                                        loop
                                        playsInline
                                        onClick={handleVideoClick}
                                        className="cursor-pointer w-full rounded-xl shadow-lg"
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                      >
                                        <source src="https://images.wyzard.ai/wyz-copilot.mp4" type="video/mp4" />
                                        Your browser does not support the video tag.
                                      </video>
                                      <div 
                                        onClick={handleVideoClick}
                                        style={{ 
                                          position: 'absolute',
                                          top: 20,
                                          right: 20,
                                          width: 50,
                                          height: 50,
                                          cursor: 'pointer',
                                          zIndex: 1000,
                                          display: 'flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          backgroundColor: 'rgba(0, 0, 0, 0.5)',
                                          borderRadius: '50%'
                                        }}
                                      >
                                        <img 
                                          src={muted ? "/mute.png" : "/unmute.png"}
                                          alt={muted ? "Unmute" : "Mute"}
                                         
                                        />
                                      </div>
                                    </div>
                                    
                                    
                                </Box>
                            </Box> */}
                        </Box>
                    </Box>
                </Box>
                </Grid>
            </Grid>
        </Container>
      </Box>
    </StyledDiv>
  )
}

export default HomeBanner;
