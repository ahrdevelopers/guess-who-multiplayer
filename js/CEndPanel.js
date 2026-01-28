function CEndPanel(oSpriteBg, oParentContainer){
    var _iScore;
    var _iEventToLaunch;
    
    var _aCbCompleted;
    var _aCbOwner;
    
    var _oBg;
    var _oMsgText;
    var _oTitleText;
    var _oScoreText;
    var _oCharacterContainer;
    var _oGroup;
    var _oListener;
    
    var _oButHome;
    var _oButRestart;
    var _oButCheck;
    
    this._init = function(oSpriteBg, oParentContainer){
        
        _aCbCompleted = new Array();
        _aCbOwner = new Array();
        
        _oBg = createBitmap(oSpriteBg);
        _oBg.x = 0;
        _oBg.y = 0;

        _oTitleText = new createjs.Text("","60px "+FONT_GAME, "#FF6699");
        _oTitleText.x = CANVAS_WIDTH/2;
        _oTitleText.y = (CANVAS_HEIGHT/2)-132;
        _oTitleText.textAlign = "center";

        _oScoreText = new createjs.Text("","40px "+FONT_GAME, "#ffffff");
        _oScoreText.x = (CANVAS_WIDTH/2);
        _oScoreText.y = (CANVAS_HEIGHT/2) - 60;
        _oScoreText.textAlign = "center";
        
        _oCharacterContainer = new createjs.Container();
        _oCharacterContainer.x = CANVAS_WIDTH/2;
        _oCharacterContainer.y = CANVAS_HEIGHT/2 + 14;
        _oCharacterContainer.scaleX = _oCharacterContainer.scaleY = 0.7;
        
        _oMsgText = new createjs.Text("","40px "+FONT_GAME, "#ffffff");
        _oMsgText.x = -60;
        _oMsgText.y = 0;
        _oMsgText.textAlign = "center";
        _oMsgText.lineHeight = 40;
        _oMsgText.lineWidth = 100;
        _oCharacterContainer.addChild(_oMsgText)
        
        _oGroup = new createjs.Container();
        _oGroup.alpha = 0;
        _oGroup.visible=false;
        
        _oGroup.addChild(_oBg,_oCharacterContainer,_oTitleText,_oScoreText);
        _oGroup.addChild(_oCharacterContainer);

        
        _oButHome = new CGfxButton(CANVAS_WIDTH/2 + 210,CANVAS_HEIGHT/2 + 124,s_oSpriteLibrary.getSprite('but_home'),_oGroup);
        _oButHome.addEventListener(ON_MOUSE_UP, this._onButHome, this);
        
        _oButCheck = new CGfxButton(CANVAS_WIDTH/2 - 226,CANVAS_HEIGHT/2 + 124,s_oSpriteLibrary.getSprite('but_check'),_oGroup);
        _oButCheck.addEventListener(ON_MOUSE_UP, this._onButCheck, this);
        
        _oButRestart = new CGfxButton(CANVAS_WIDTH/2 -8,CANVAS_HEIGHT/2 + 124,s_oSpriteLibrary.getSprite('but_restart'),_oGroup);
        _oButRestart.addEventListener(ON_MOUSE_UP, this._onButRestart, this);
        
        oParentContainer.addChild(_oGroup);
    };
    
    this.unload = function(){
        _oButHome.unload();
        _oButRestart.unload();
        _oButCheck.unload();
        
        _oGroup.off("mousedown",_oListener);
    };
    
    this._initListener = function(){
        _oListener = _oGroup.on("mousedown",function(){});
        $(s_oMain).trigger("show_interlevel_ad");
    };
    
    this.show = function(szTitle,szMsg,iCharacter,iScore){
        _iScore = iScore;
        
        _oTitleText.text = szTitle; 
        _oMsgText.text = szMsg;
        _oScoreText.text = TEXT_FINAL_SCORE + " " + iScore;
        
        var oSprite;
        if(iCharacter !== null && iCharacter !== undefined){
            var oSprite = s_oSpriteLibrary.getSprite('character_'+iCharacter);
        }else {
            var oSprite = s_oSpriteLibrary.getSprite('character_hidden');
        }
        
        
        var oCharacter = createBitmap(oSprite);
        oCharacter.x =  20;
        oCharacter.y = -30;
        _oCharacterContainer.addChild(oCharacter);
        
        _oGroup.visible = true;
        
        var oParent = this;
        createjs.Tween.get(_oGroup).to({alpha:1 }, 500).call(function() {oParent._initListener();});
        
        $(s_oMain).trigger("save_score",iScore);
        
        //s_oCrazyApiManager.showLeaderboardBanner();
    };
    
    this._onExit = function(){
        _oGroup.off("mousedown",_oListener);
        oParentContainer.removeChild(_oGroup);
        $(s_oMain).trigger("share_event",_iScore);
        
        s_oGame.onExit();
    };
    
    this.addEventListener = function( iEvent,cbCompleted, cbOwner ){
        _aCbCompleted[iEvent]=cbCompleted;
        _aCbOwner[iEvent] = cbOwner; 
    };
    
    this.removeScore = function(){
        //_oHeaderContainer.removeAllChildren();
        //_oGroup.removeChild(_oScoreContainer);
    };
    
    this._onButHome = function(){
        //s_oCrazyApiManager.hideLeaderboardBanner();
        
        _iEventToLaunch = ON_BACK_MENU;
        if(_aCbCompleted[_iEventToLaunch]){
            _aCbCompleted[_iEventToLaunch].call(_aCbOwner[_iEventToLaunch]);
        }
    };
    
    this._onButRestart = function(){
        //s_oCrazyApiManager.hideLeaderboardBanner();
        
        _iEventToLaunch = ON_RESTART;
        if(_aCbCompleted[_iEventToLaunch]){
            _aCbCompleted[_iEventToLaunch].call(_aCbOwner[_iEventToLaunch]);
        }
    };
    
    this._onButCheck = function(){
        _iEventToLaunch = ON_CHECK;
        if(_aCbCompleted[_iEventToLaunch]){
            _aCbCompleted[_iEventToLaunch].call(_aCbOwner[_iEventToLaunch]);
        }
    };
    
    this.hideRestartButton = function(){
        _oButRestart.setVisible(false);
    };
    
    this.hideButtons = function(){
        _oButHome.setVisible(false);
        _oButRestart.setVisible(false);
        _oButCheck.setVisible(false);
    };
    
    this.showButtons = function(){
        _oButHome.setVisible(true);
        _oButRestart.setVisible(true);
        _oButCheck.setVisible(true);
    };
    
    this.changeMessage = function(szMsg){
        _oTitleText.text = szMsg;
    };
    
    this.changeOpponentName = function(szText){
        _oMsgText.text = szText;
    };
    
    this.centerRemainingButtons = function(){
        var oSpriteBg = s_oSpriteLibrary.getSprite("msg_box");
        _oButHome.setX(-150);
        _oButHome.setVisible(true);
        
        _oButCheck.setX(150);
        _oButCheck.setVisible(true);
    };
    
    this.hide = function(){
        _oGroup.visible = false;
    };
    
    this.reShow = function(){
        _oGroup.visible = true;
    };
    
    this._init(oSpriteBg, oParentContainer);
    
    return this;
}