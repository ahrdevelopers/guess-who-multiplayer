function CMain(oData){
    var _bUpdate;
    var _iCurResource = 0;
    var RESOURCE_TO_LOAD = 0;
    var _iState = STATE_LOADING;
    var _oData;
    
    var _oPreloader;
    var _oMenu;
    var _oHelp;

    this.initContainer = function(){
        var canvas = document.getElementById("canvas");
        s_oStage = new createjs.Stage(canvas);
        createjs.Touch.enable(s_oStage);
		
	s_bMobile = jQuery.browser.mobile;
        if(s_bMobile === false){
            s_oStage.enableMouseOver(20);  
            $('body').on('contextmenu', '#canvas', function(e){ return false; });
        }
		
        s_iPrevTime = new Date().getTime();

	createjs.Ticker.addEventListener("tick", this._update);
        createjs.Ticker.framerate = FPS;
        
        if(navigator.userAgent.match(/Windows Phone/i)){
                DISABLE_SOUND_MOBILE = true;
        }
        
        s_oSpriteLibrary  = new CSpriteLibrary();

        s_oNetworkManager = new CNetworkManager();

        //ADD PRELOADER
        _oPreloader = new CPreloader();
        
        s_oCrazyApiManager = new CCrazyApiManager();
        //s_oCrazyApiManager.addEventListener(ON_ADS_STARTED, this.stopUpdate, this);
        //s_oCrazyApiManager.addEventListener(ON_ADS_FINISHED, this.startUpdate, this);
    };
    
    this.preloaderReady = function(){
        if(DISABLE_SOUND_MOBILE === false || s_bMobile === false){
            this._initSounds();
        }
        
        this._loadImages();
        _bUpdate = true;
    };
    
    this.soundLoaded = function(){
         _iCurResource++;
         var iPerc = Math.floor(_iCurResource/RESOURCE_TO_LOAD *100);

         _oPreloader.refreshLoader(iPerc);
    };
    
    this._initSounds = function(){
        var aSoundsInfo = new Array();
        
        aSoundsInfo.push({path: './sounds/',filename:'soundtrack',loop:true,volume:1, ingamename: 'soundtrack'});
        aSoundsInfo.push({path: './sounds/',filename:'click',loop:false,volume:1, ingamename: 'click'});
        aSoundsInfo.push({path: './sounds/',filename:'alert',loop:false,volume:1, ingamename: 'alert'});
        aSoundsInfo.push({path: './sounds/',filename:'gameover',loop:false,volume:1, ingamename: 'gameover'});
        aSoundsInfo.push({path: './sounds/',filename:'select_character',loop:false,volume:1, ingamename: 'select_character'});
        aSoundsInfo.push({path: './sounds/',filename:'win',loop:false,volume:1, ingamename: 'win'});


        RESOURCE_TO_LOAD += aSoundsInfo.length;

        s_aSounds = new Array();
        for(var i=0; i<aSoundsInfo.length; i++){
            s_aSounds[aSoundsInfo[i].ingamename] = new Howl({ 
                                                            src: [aSoundsInfo[i].path+aSoundsInfo[i].filename+'.mp3'],
                                                            autoplay: false,
                                                            preload: true,
                                                            loop: aSoundsInfo[i].loop, 
                                                            volume: aSoundsInfo[i].volume,
                                                            onload: s_oMain.soundLoaded
                                                        });
        }
    };

    this._loadImages = function(){
        s_oSpriteLibrary.init( this._onImagesLoaded,this._onAllImagesLoaded, this );

        s_oSpriteLibrary.addSprite("but_fullscreen","./sprites/but_fullscreen.png");
        s_oSpriteLibrary.addSprite("but_restart","./sprites/but_restart.png");
        s_oSpriteLibrary.addSprite("but_home","./sprites/but_home.png");
        s_oSpriteLibrary.addSprite("but_check","./sprites/but_check.png");
        s_oSpriteLibrary.addSprite("but_confirm","./sprites/but_confirm.png");
        s_oSpriteLibrary.addSprite("but_config","./sprites/but_config.png");
        s_oSpriteLibrary.addSprite("local_but","./sprites/local_but.png");
        s_oSpriteLibrary.addSprite("multiplayer_but","./sprites/multiplayer_but.png");
        s_oSpriteLibrary.addSprite("but_config","./sprites/but_config.png");
        s_oSpriteLibrary.addSprite("but_exit","./sprites/but_exit.png");
        s_oSpriteLibrary.addSprite("bg_menu","./sprites/bg_menu.jpg");
        s_oSpriteLibrary.addSprite("bg_game","./sprites/bg_game.jpg");
        s_oSpriteLibrary.addSprite("msg_box","./sprites/msg_box.png");
        s_oSpriteLibrary.addSprite("audio_icon","./sprites/audio_icon.png");
        s_oSpriteLibrary.addSprite("right_but","./sprites/right_but.png");
        s_oSpriteLibrary.addSprite("left_but","./sprites/left_but.png");
        s_oSpriteLibrary.addSprite("but_ok","./sprites/but_ok.png");
        s_oSpriteLibrary.addSprite("but_no","./sprites/but_no.png");
        s_oSpriteLibrary.addSprite("disable_character","./sprites/disable_character.png");
        s_oSpriteLibrary.addSprite("character_over","./sprites/character_over.png");
        s_oSpriteLibrary.addSprite("character_hidden","./sprites/character_hidden.png");
        s_oSpriteLibrary.addSprite("player_icon","./sprites/player_icon.png");
        s_oSpriteLibrary.addSprite("cpu_icon","./sprites/cpu_icon.png");
        s_oSpriteLibrary.addSprite("character_mini","./sprites/character_mini.png");
        s_oSpriteLibrary.addSprite("wrong_answer","./sprites/wrong_answer.png");
        s_oSpriteLibrary.addSprite("encouragment","./sprites/encouragment.png");
        s_oSpriteLibrary.addSprite("blink_question","./sprites/blink_question.png");
        s_oSpriteLibrary.addSprite("but_credits","./sprites/but_credits.png");
        s_oSpriteLibrary.addSprite("logo_credits","./sprites/logo_credits.png");
        s_oSpriteLibrary.addSprite("cg_logo","./sprites/cg_logo.png");
        
        
        
        for( var i=0;i<NUM_CHARACTER;i++){
            s_oSpriteLibrary.addSprite("character_"+i,"./sprites/characters/character_"+i+".png");
        }
        
        RESOURCE_TO_LOAD += s_oSpriteLibrary.getNumSprites();
        s_oSpriteLibrary.loadSprites();
    };
    
    this._onImagesLoaded = function(){
        _iCurResource++;
        var iPerc = Math.floor(_iCurResource/RESOURCE_TO_LOAD *100);

        _oPreloader.refreshLoader(iPerc);
    };
    
    this._onAllImagesLoaded = function(){
        
    };
    
    this.onAllPreloaderImagesLoaded = function(){
        this._loadImages();
    };
    
    this._onRemovePreloader = function(){
        _oPreloader.unload();
        s_oSoundTrack = playSound("soundtrack", 1, true);

        s_oGuessSettings = new CGuessSettings();
        s_oMain.gotoMenu();
    };
    
    this.gotoMenu = function(){
        _oMenu = new CMenu();
        _iState = STATE_MENU;
    };
    
    this.gotoGame = function(iType){
        s_oGame = new CGameSingle(_oData);
        _iState = STATE_GAME;
    };
    
    this.gotoGameMulti = function(){
        s_oGame = new CGameMulti(_oData);   	 	
        _iState = STATE_GAME;
    };
    
    
    this.gotoGameWithBot = function(){
        s_oGame = new CGameSingleWithBot(_oData);   
        _iState = STATE_GAME;
    };
    
    this.gotoHelp = function(){
        _oHelp = new CHelp();
        _iState = STATE_HELP;
    };
	
    this.stopUpdate = function(){
        _bUpdate = false;
        createjs.Ticker.paused = true;
        $("#block_game").css("display","block");
        Howler.mute(true);
     };

    this.startUpdate = function(){
        s_iPrevTime = new Date().getTime();
        _bUpdate = true;
        createjs.Ticker.paused = false;
        $("#block_game").css("display","none");

        if(s_bAudioActive){
                Howler.mute(false);
        }
    };

    
    this._update = function(event){
        if(_bUpdate === false){
                return;
        }
        
        var iCurTime = new Date().getTime();
        s_iTimeElaps = iCurTime - s_iPrevTime;
        s_iCntTime += s_iTimeElaps;
        s_iCntFps++;
        s_iPrevTime = iCurTime;
        
        if ( s_iCntTime >= 1000 ){
            s_iCurFps = s_iCntFps;
            s_iCntTime-=1000;
            s_iCntFps = 0;
        }
        
        s_oStage.update(event);

    };
    
    s_oMain = this;
    
    _oData = oData;
    
    ENABLE_FULLSCREEN = false//oData.fullscreen;
    ENABLE_CHECK_ORIENTATION = false;
    
    GAME_PLAYERIO_ID = oData.playerIO_ID;
    
    this.initContainer();
}
var s_bMobile;
var s_bAudioActive = true;
var s_iCntTime = 0;
var s_iTimeElaps = 0;
var s_iPrevTime = 0;
var s_iCntFps = 0;
var s_iCurFps = 0;
var s_oGuessSettings;
var s_bFullscreen = false;
var s_aSounds = new Array();

var s_oStage;
var s_oMain;
var s_oSpriteLibrary;
var s_oSoundTrack;
var s_oNetworkManager;
var s_bMultiplayer;
var s_bPlayWithBot;

var s_oCrazyApiManager;