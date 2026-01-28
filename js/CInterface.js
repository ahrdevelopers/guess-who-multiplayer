function CInterface(){
    var _iCurQuestion;
    var _iQuestionIndex;
    
    var _fRequestFullScreen = null;
    var _fCancelFullScreen = null;
    
    var _pStartPosAudio;
    var _pStartPosExit;
    var _pStartPosFullscreen;
    var _oButExit;
    var _oScoreText;
    var _oPointsText;
    var _oQuestionAnim;
    var _oLeftBut;
    var _oRightBut;
    var _oOkBut;
    var _oPlayerCharacterToGuess = null;
    var _oOpponentCharacterToGuess = null;
    var _oPlayerNameToGuess;
    var _oOpponentNameToGuess;
    var _oMsgBox;
    var _oOpponentPanel;
    var _oEncouragment;
    var _oBlinkQuestion;
    var _oAudioToggle;
    var _oButFullscreen;
    var _oAreYouSurePanel;
    var _oGUIExpandible;
    var _oPlayerIcon;
    var _oOpponentIcon;
    var _oPlayerInfoContainer;
    
    this._init = function(){
        _iCurQuestion = 0;
        _iQuestionIndex = 0;
        
	_oScoreText = new createjs.Text(TEXT_SCORE,"54px "+FONT_GAME, "#FF6699");
        _oScoreText.x = 1150;
        _oScoreText.y = 166; 
        _oScoreText.textAlign = "center";
        _oScoreText.textBaseline = "alphabetic";
        s_oStage.addChild(_oScoreText);

        _oPointsText = new createjs.Text("0","54px "+FONT_GAME, "#FFCC00");
        _oPointsText.x = 1218;
        _oPointsText.y = 166; 
        _oPointsText.textAlign = "left";
        _oPointsText.textBaseline = "alphabetic";
        s_oStage.addChild(_oPointsText);
        
        _oQuestionAnim = new CQuestionAnim(628,CANVAS_HEIGHT- 58,s_oGuessSettings.getQuestion(0).question,s_oGuessSettings.getQuestion(1).question);
        
        _oLeftBut = new CGfxSpriteButton(322,CANVAS_HEIGHT-40,s_oSpriteLibrary.getSprite('left_but'));
        _oLeftBut.addEventListener(ON_MOUSE_UP, this._onLeftRelease, this);
        
        _oRightBut = new CGfxSpriteButton(938,CANVAS_HEIGHT-40,s_oSpriteLibrary.getSprite('right_but'));
        _oRightBut.addEventListener(ON_MOUSE_UP, this._onRightRelease, this);
        
        _oOkBut = new CGfxSpriteButton(1026,CANVAS_HEIGHT-40,s_oSpriteLibrary.getSprite('but_ok'));
        _oOkBut.addEventListener(ON_MOUSE_UP, this._onOkRelease, this);

        _oPlayerCharacterToGuess = new createjs.Container();
        _oPlayerCharacterToGuess.x = 1092;
        _oPlayerCharacterToGuess.y = 184;
        s_oStage.addChild(_oPlayerCharacterToGuess);
        
        _oOpponentCharacterToGuess = new createjs.Container();
        _oOpponentCharacterToGuess.x = 1096;
        _oOpponentCharacterToGuess.y = 426;
        s_oStage.addChild(_oOpponentCharacterToGuess);
        
        _oPlayerNameToGuess = new createjs.Text("","37px "+FONT_GAME, "#fff");
        _oPlayerNameToGuess.x = _oPlayerCharacterToGuess.x + 80;
        _oPlayerNameToGuess.y = _oPlayerCharacterToGuess.y + 190;
        _oPlayerNameToGuess.textAlign = "center";
        _oPlayerNameToGuess.textBaseline = "alphabetic";
         s_oStage.addChild(_oPlayerNameToGuess);
        
        _oOpponentNameToGuess = new createjs.Text("","37px "+FONT_GAME, "#fff");
        _oOpponentNameToGuess.x = _oOpponentCharacterToGuess.x + 76;
        _oOpponentNameToGuess.y = _oOpponentCharacterToGuess.y + 180;
        _oOpponentNameToGuess.textAlign = "center";
        _oOpponentNameToGuess.textBaseline = "alphabetic";
         s_oStage.addChild(_oOpponentNameToGuess);
        
        _oPlayerInfoContainer = new createjs.Container();
        s_oStage.addChild(_oPlayerInfoContainer)
        
        _oPlayerIcon = createBitmap(s_oSpriteLibrary.getSprite('player_icon'));
        _oPlayerIcon.x = 1073;
        _oPlayerIcon.y = 168;
        _oPlayerInfoContainer.addChild(_oPlayerIcon);

        _oOpponentIcon = createBitmap(s_oSpriteLibrary.getSprite('cpu_icon'));
        _oOpponentIcon.x = 1073;
        _oOpponentIcon.y = 402;
        _oPlayerInfoContainer.addChild(_oOpponentIcon);
        
        
        var oSprite = s_oSpriteLibrary.getSprite('blink_question');
        var oData = {   
                        framerate:3,
                        images: [oSprite], 
                        // width, height & registration point of each sprite
                        frames: {width: oSprite.width, height: oSprite.height/2}, 
                        animations: {  idle: [0],blink: [0,1]}
                   };
        
        var oObjSpriteSheet = new createjs.SpriteSheet(oData);
        
        _oBlinkQuestion = createSprite(oObjSpriteSheet, "idle",0,0,oSprite.width,oSprite.height/2);
        _oBlinkQuestion.x = 362;
        _oBlinkQuestion.y = 694;
        s_oStage.addChild(_oBlinkQuestion);
        
        _oEncouragment = new CEncouragement(292,-200);
        
        var oSprite = s_oSpriteLibrary.getSprite('but_exit');
        _pStartPosExit = {x:CANVAS_WIDTH - (oSprite.width/2) - 10,y:(oSprite.height/2) + 10};
        _oButExit = new CGfxButton(_pStartPosExit.x,_pStartPosExit.y,oSprite,s_oStage);
        _oButExit.addEventListener(ON_MOUSE_UP, this._onExit, this);
        
        var oExitX = _pStartPosExit.x;
        
        if(DISABLE_SOUND_MOBILE === false || s_bMobile === false){
            _pStartPosAudio = {x:_oButExit.getX() - oSprite.width - 10,y:(oSprite.height/2) + 10};
            _oAudioToggle = new CToggle(_pStartPosAudio.x,_pStartPosAudio.y,s_oSpriteLibrary.getSprite('audio_icon'), s_bAudioActive, s_oStage);
            _oAudioToggle.addEventListener(ON_MOUSE_UP, this._onAudioToggle, this);
            
            oExitX = _pStartPosAudio.x;
        }
        
        var doc = window.document;
        var docEl = doc.documentElement;
        _fRequestFullScreen = docEl.requestFullscreen || docEl.mozRequestFullScreen || docEl.webkitRequestFullScreen || docEl.msRequestFullscreen;
        _fCancelFullScreen = doc.exitFullscreen || doc.mozCancelFullScreen || doc.webkitExitFullscreen || doc.msExitFullscreen;

        if(ENABLE_FULLSCREEN === false){
            _fRequestFullScreen = false;
        }

        if (_fRequestFullScreen && screenfull.enabled){
            oSprite = s_oSpriteLibrary.getSprite("but_fullscreen")
            _pStartPosFullscreen = {x:oExitX - oSprite.width/2 - 10,y:(oSprite.height/2) + 10};
            _oButFullscreen = new CToggle(_pStartPosFullscreen.x,_pStartPosFullscreen.y,oSprite,s_bFullscreen, s_oStage);
            _oButFullscreen.addEventListener(ON_MOUSE_UP,this._onFullscreenRelease,this);
        }
        
        var oSprite = s_oSpriteLibrary.getSprite('but_config');
        _oGUIExpandible = new CGUIExpandible(_pStartPosExit.x, _pStartPosExit.y, oSprite, s_oStage);
        _oGUIExpandible.addButton(_oButExit);
        
        if(DISABLE_SOUND_MOBILE === false || s_bMobile === false){
            _oGUIExpandible.addButton(_oAudioToggle);
        }
        
        if (_fRequestFullScreen && screenfull.enabled){
            _oGUIExpandible.addButton(_oButFullscreen);
        }
        
        _oOpponentPanel = new COpponentPanel();
        
        _oMsgBox = new CMsgBox();
        _oMsgBox.show(TEXT_CHOOSE_CHARACTER);
        
        _oAreYouSurePanel = new CAreYouSurePanel(s_oStage);
        _oAreYouSurePanel.addEventListener(ON_BUT_YES_DOWN, this._onConfirmExit, this);
        
        this.disableQuestionGUI();
        
        this.refreshButtonPos (s_iOffsetX,s_iOffsetY);
    };
    
    this.unload = function(){
        _oGUIExpandible.unload();
        
        _oButExit.unload();
        _oButExit = null;
        
        if(DISABLE_SOUND_MOBILE === false || s_bMobile === false){
            _oAudioToggle.unload();
            _oAudioToggle = null;
        }
        if (_fRequestFullScreen && screenfull.enabled){
                _oButFullscreen.unload();
        }
        _oAreYouSurePanel.unload();
        s_oInterface = null;
    };
    
    this.refreshButtonPos = function(iNewX,iNewY){
        _oGUIExpandible.refreshPos();
        /*
        _oButExit.setPosition(_pStartPosExit.x - iNewX,iNewY + _pStartPosExit.y);
        if(DISABLE_SOUND_MOBILE === false || s_bMobile === false){
            _oAudioToggle.setPosition(_pStartPosAudio.x - iNewX,iNewY + _pStartPosAudio.y);
        }
        if (_fRequestFullScreen && screenfull.enabled){
                _oButFullscreen.setPosition(_pStartPosFullscreen.x - iNewX, _pStartPosFullscreen.y + iNewY);
        }*/
    };

    this.resetFullscreenBut = function(){
	if (_fRequestFullScreen && screenfull.enabled){
		_oButFullscreen.setActive(s_bFullscreen);
	}
    };

        
    this._onFullscreenRelease = function(){
	if(s_bFullscreen) { 
		_fCancelFullScreen.call(window.document);
	}else{
		_fRequestFullScreen.call(window.document.documentElement);
	}
	
	sizeHandler();
    };

    this.refreshScore = function(iScore){
        _oPointsText.text = ""+iScore;
    };
    
    this.disableQuestionGUI = function(){
        _oLeftBut.disable();
        _oRightBut.disable();
        _oOkBut.disable();
    };
    
    this.enableQuestionGUI = function(){
        _oLeftBut.enable();
        _oRightBut.enable();
        _oOkBut.enable();

        _iQuestionIndex = s_oGame.getPlayerQuestions(0).index
        _oQuestionAnim.showQuestion(s_oGame.getPlayerQuestions(0).question);
        
        this.blinkQuestion(true);
    };
    
    this.blinkQuestion = function(bBlink){
        if(bBlink){
            _oBlinkQuestion.gotoAndPlay("blink");
        }else{
            _oBlinkQuestion.gotoAndStop("idle");
        }
        
    };
    
    this.setCharacters = function(iPlayer){
        if(_oPlayerCharacterToGuess.numChildren >0){
            _oPlayerCharacterToGuess.removeAllChildren();
            _oPlayerNameToGuess.text = "";
        }
        
        if(_oOpponentCharacterToGuess.numChildren >0){
            _oOpponentCharacterToGuess.removeAllChildren();
            _oOpponentNameToGuess.text = "";
        }

        var oBmp = createBitmap(s_oSpriteLibrary.getSprite('character_'+iPlayer));
        oBmp.scaleX = oBmp.scaleY = 1.2;
        _oPlayerCharacterToGuess.addChild(oBmp);
        
        _oPlayerNameToGuess.text = s_oGuessSettings.getCharacterName(iPlayer);
        
        oBmp = createBitmap(s_oSpriteLibrary.getSprite('character_hidden'));
        _oOpponentCharacterToGuess.addChild(oBmp);
        
        _oOpponentNameToGuess.text = "?????";
    };
    
    this.setPlayerCharacter = function(iIndex){
        if(_oPlayerCharacterToGuess.numChildren >0){
            _oPlayerCharacterToGuess.removeAllChildren();
            _oPlayerNameToGuess.text = "";
        }
        
        var oBmp = createBitmap(s_oSpriteLibrary.getSprite('character_'+iIndex));
        oBmp.scaleX = oBmp.scaleY = 1.2;
        _oPlayerCharacterToGuess.addChild(oBmp);
        
        _oPlayerNameToGuess.text = s_oGuessSettings.getCharacterName(iIndex);
    };
    
    this.setHiddenCharacter = function(iIndex){
        if(_oOpponentCharacterToGuess.numChildren >0){
            _oOpponentCharacterToGuess.removeAllChildren();
            _oOpponentNameToGuess.text = "";
        }
        
        var oBmp = createBitmap(s_oSpriteLibrary.getSprite('character_hidden'));
        _oOpponentCharacterToGuess.addChild(oBmp);
        
        _oOpponentNameToGuess.text = "?????";
    };
    
    this.clearCharacters = function(){
        _oOpponentCharacterToGuess.removeAllChildren();
        _oOpponentNameToGuess.text = "";
        
        _oPlayerCharacterToGuess.removeAllChildren();
        _oPlayerNameToGuess.text = "";
            
    };
    
    this.setOpponentCharacter = function(iIndex){
        var oBmp = createBitmap(s_oSpriteLibrary.getSprite('character_'+iIndex));
        _oOpponentCharacterToGuess.addChild(oBmp);
    };
    
    this.setOpponentIcon = function(oSprite){
        _oOpponentIcon.image = oSprite;
    };
    
    this.setPlayersInfo = function(szPlayerName, szOpponentName){
        var oPlayerName = new createjs.Text(szPlayerName,"20px arial", "#FFF");
        oPlayerName.x = _oPlayerIcon.x + _oPlayerIcon.getBounds().width + 6;
        oPlayerName.y = _oPlayerIcon.y + 16; 
        oPlayerName.textAlign = "left";
        oPlayerName.textBaseline = "middle";
        oPlayerName.shadow = new createjs.Shadow("#000000", 2, 2, 2);
        _oPlayerInfoContainer.addChild(oPlayerName);
        
        var oOpponentName = new createjs.Text(szOpponentName,"20px arial", "#FFF");
        oOpponentName.x = _oOpponentIcon.x + _oOpponentIcon.getBounds().width + 6;
        oOpponentName.y = _oOpponentIcon.y + 16; 
        oOpponentName.textAlign = "left";
        oOpponentName.textBaseline = "middle";
        oOpponentName.shadow = new createjs.Shadow("#000000", 2, 2, 2);
        _oPlayerInfoContainer.addChild(oOpponentName);
    };
    
    this.showMsgBox = function(szText){
        _oMsgBox.show(szText);
    };
    
    this.isOpponentPanelShown = function(){
        return _oOpponentPanel.isShown();
    };
    
    this.showOpponentPanel = function(szText){
        _oOpponentPanel.show(szText);
    };
    
    this.hideOpponentPanel = function(){
        _oOpponentPanel.hide();
    };
    
    this.showWrongReply = function(){
        _oOpponentPanel.showWrongReply();
    };
    
    this.showEncouragement = function(szText){
        _oEncouragment.show(szText);
    };
    
    this._onRightRelease = function(){
        if(!_oQuestionAnim.isAvailable()){
            return;
        }
        
        this.blinkQuestion(false);
        if(_iCurQuestion === (s_oGame.getNumPlayerQuestions()-1)){
            _oQuestionAnim.moveLeft(s_oGame.getPlayerQuestions(_iCurQuestion).question,s_oGame.getPlayerQuestions(0).question);
        
            _iQuestionIndex = s_oGame.getPlayerQuestions(0).index;
            _iCurQuestion = 0;
        }else{
            _oQuestionAnim.moveLeft(s_oGame.getPlayerQuestions(_iCurQuestion).question,s_oGame.getPlayerQuestions(_iCurQuestion+1).question);
        
            _iQuestionIndex = s_oGame.getPlayerQuestions(_iCurQuestion+1).index;
            _iCurQuestion++; 
        }
    };
    
    this._onLeftRelease = function(){
        if(!_oQuestionAnim.isAvailable()){
            return;
        }
        
        this.blinkQuestion(false);
        if(_iCurQuestion === 0){
             _oQuestionAnim.moveRight(s_oGame.getPlayerQuestions(s_oGame.getNumPlayerQuestions()-1).question,s_oGame.getPlayerQuestions(_iCurQuestion).question);
        
            _iQuestionIndex = s_oGame.getPlayerQuestions(s_oGame.getNumPlayerQuestions()-1).index;
            _iCurQuestion = s_oGame.getNumPlayerQuestions()-1;
        }else{
            _oQuestionAnim.moveRight(s_oGame.getPlayerQuestions(_iCurQuestion-1).question,s_oGame.getPlayerQuestions(_iCurQuestion).question);
        
            _iQuestionIndex = s_oGame.getPlayerQuestions(_iCurQuestion-1).index;
            _iCurQuestion--;
        }
    };
    
    this._onOkRelease = function(){
        this.blinkQuestion(false);
        this.disableQuestionGUI();
        
        _oQuestionAnim.hideQuestion();
        
        s_oGame.onPlayerAsking(_iCurQuestion,_iQuestionIndex);
        
        _iCurQuestion = 0;
        _iQuestionIndex = s_oGame.getPlayerQuestions(_iCurQuestion).index;
    };
    
    this._onAudioToggle = function(){
        Howler.mute(s_bAudioActive);
        s_bAudioActive = !s_bAudioActive;
    };
    
    this._onExit = function(){
        _oAreYouSurePanel.show(TEXT_ARE_SURE, 64);
        
        s_oCrazyApiManager.setGamePlayStart(false);
    };
    
    this._onConfirmExit = function(){
        s_oGame.onExit();
    };
    
    s_oInterface = this;
     
    this._init();
    
    return this;
}

var s_oInterface = null;