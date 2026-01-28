function CCreditsPanel(){
    
    var _oBg;
    var _oButExit;
    var _oMsgText;
    
    var _oFade;
    var _oHitArea;
    
    var _oLink;
    var _oContainer;
    var _oListener;
    
    var _pStartPosExit;
    
    this._init = function(){
        
        _oContainer = new createjs.Container();
        _oContainer.x = CANVAS_WIDTH/2;
        _oContainer.y = CANVAS_HEIGHT/2;
        s_oStage.addChild(_oContainer);
        
        
        _oFade = new createjs.Shape();
        _oFade.graphics.beginFill("rgba(0,0,0,0.7)").drawRect(-CANVAS_WIDTH/2, -CANVAS_HEIGHT/2, CANVAS_WIDTH, CANVAS_HEIGHT);
        _oContainer.addChild(_oFade);
        
        var oSprite = s_oSpriteLibrary.getSprite('msg_box');
        _oBg = createBitmap(oSprite);
        
        _oBg.regX = oSprite.width/2;
        _oBg.regY = oSprite.height/2;
        _oContainer.addChild(_oBg);
        
        var oDeveloped = new createjs.Text(TEXT_DEVELOPED,"30px "+FONT_GAME, "#ffffff");
        oDeveloped.y = -oSprite.height/2 + 270;
        oDeveloped.textAlign = "center";
        oDeveloped.textBaseline = "middle";
        oDeveloped.lineWidth = 300;
        _oContainer.addChild(oDeveloped);

        var oSprite = s_oSpriteLibrary.getSprite('logo_credits');
        var oLogoCTL = createBitmap(oSprite);
        //oLogoCTL.on("click",this._onLogoButRelease);
        oLogoCTL.regX = oSprite.width/2;
        oLogoCTL.regY = oSprite.height/2;
        oLogoCTL.y = -50;
        _oContainer.addChild(oLogoCTL);
        

        var oBrought = new createjs.Text(TEXT_BROUGHT,"30px "+FONT_GAME, "#ffffff");
        oBrought.y = 30;
        oBrought.textAlign = "center";
        oBrought.textBaseline = "middle";
        oBrought.lineWidth = 500;
        _oContainer.addChild(oBrought);
        
        var oSprite = s_oSpriteLibrary.getSprite('cg_logo');
        var oLogoCG = createBitmap(oSprite);
        //oLogoCG.on("click",this._onLogoButRelease);
        oLogoCG.regX = oSprite.width/2;
        oLogoCG.regY = oSprite.height/2;
        oLogoCG.y = 100;
        oLogoCG.scale = 0.8;
        _oContainer.addChild(oLogoCG);
        
        _oHitArea = new createjs.Shape();
        _oHitArea.graphics.beginFill("#0f0f0f").drawRect(-CANVAS_WIDTH/2, -CANVAS_HEIGHT/2, CANVAS_WIDTH, CANVAS_HEIGHT);
        _oHitArea.alpha = 0.01;
        _oListener = _oHitArea.on("click", function(){});
        _oContainer.addChild(_oHitArea);
                
        var oSprite = s_oSpriteLibrary.getSprite('but_exit');
        _pStartPosExit = {x: 224, y: -120};
        _oButExit = new CGfxButton(_pStartPosExit.x, _pStartPosExit.y, oSprite, _oContainer);
        _oButExit.addEventListener(ON_MOUSE_UP, this.unload, this);
        
        
    };
    
    this.unload = function(){
        _oHitArea.off("click", _oListener);
        
        _oButExit.unload(); 
        _oButExit = null;

        s_oStage.removeChild(_oContainer);
    };
    
    this._onLogoButRelease = function(){
        window.open("http://www.codethislab.com/index.php?&l=en");
    };
    
    this._init();
    
    
};


