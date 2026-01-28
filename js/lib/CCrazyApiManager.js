//////CRAZYGAMES
var ON_ADS_STARTED = 0;
var ON_ADS_FINISHED = 1;
var ON_ADS_ERROR = 2;

var ON_BANNER_RENDERED = 3;
var ON_BANNER_ERROR = 4;

var BANNER_LEADERBOARD = "leaderboard";
var BANNER_MEDIUM = "medium";
var BANNER_MOBILE = "mobile";

function CCrazyApiManager(){
    const crazysdk = window.CrazyGames.CrazySDK.getInstance();
    
    var _bGamePlayStart;
    var _bLeaderboardBannerActive;
    var _bMediumBannerActive;
    var _bMobileBannerActive;
    
    var _aCbCompleted;
    var _aCbOwner;
    
    var _oLoading;
    
    this._init = function(){
        _aCbCompleted=new Array();
        _aCbOwner =new Array();
        
        crazysdk.init();
        
        this._initListener();

        _bLeaderboardBannerActive = false;
        _bMediumBannerActive = false;
        _bMobileBannerActive = false;
        
        $("#"+BANNER_LEADERBOARD).hide();
        $("#"+BANNER_MEDIUM).hide();
        $("#"+BANNER_MOBILE).hide();
        
        _bGamePlayStart = false;
        
        _oLoading = new createjs.Container();
        _oLoading.on("click", function(){}, this);

        var oBG = new createjs.Shape();
        oBG.graphics.beginFill("rgba(0,0,0,0.7)").drawRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        _oLoading.addChild(oBG);
    };
    
    this.unload = function(){
        this._removeEventListener();
    };
    
    this.setGamePlayStart = function(bVal){       
        if(bVal && !_bGamePlayStart){
            crazysdk.gameplayStart();
            _bGamePlayStart = true;
        }else if(!bVal && _bGamePlayStart) {
            crazysdk.gameplayStop();
            _bGamePlayStart = false;
        }
    };
    
    this.setHappyTime = function(){
        crazysdk.happytime();
    };
    
    this.showLoadingPanel = function(){
        s_oStage.addChild(_oLoading);
    };
    
    this.hideLoadingPanel = function(){
        s_oStage.removeChild(_oLoading);
    };
    
    this.showMidAds = function(){
        s_oCrazyApiManager.showLoadingPanel();
        
        crazysdk.requestAd('midgame');
    };
    
    this.showRewardedAds = function(){
        crazysdk.requestAd('rewarded');
    };
    
    this.showLeaderboardBanner = function(){
        if(s_bMobile){
            this.showMobileBanner();
        }else {
            _bLeaderboardBannerActive = true;
            $("#"+BANNER_LEADERBOARD).css("display","block");
            if(crazysdk && crazysdk.requestBanner){
                crazysdk.requestBanner([
                    {
                        containerId: BANNER_LEADERBOARD,
                        size: '728x90',
                    },
                ]);
            }else {
                this.bannerError("crazysdk.requestBanner not found");
            }
        }
        
    };
    
    this.hideLeaderboardBanner = function(){
        if(s_bMobile){
            this.hideMobileBanner();
        }else {
            _bLeaderboardBannerActive = false;
            $("#"+BANNER_LEADERBOARD).hide();
        }
    };
    
    this.showMediumBanner = function(){
        if(s_bMobile){
            this.showMobileBanner();
        }else {
            _bMediumBannerActive = true;
            $("#"+BANNER_MEDIUM).css("display","block");
            if(crazysdk && crazysdk.requestBanner){
                crazysdk.requestBanner([
                    {
                        containerId: BANNER_MEDIUM,
                        size: '300x250',
                    },
                ]);
            }else {
                this.bannerError("crazysdk.requestBanner not found");
            }
        }
        
    };
    
    this.hideMediumBanner = function(){
        if(s_bMobile){
            this.hideMobileBanner();
        }else {
            _bMediumBannerActive = false;
            $("#"+BANNER_MEDIUM).hide();
        }
    };
    
    this.showMobileBanner = function(){
        _bMobileBannerActive = true;
        $("#"+BANNER_MOBILE).css("display","block");
        if(crazysdk && crazysdk.requestBanner){
            crazysdk.requestBanner([
                {
                    containerId: BANNER_MOBILE,
                    size: '320x50',
                },
            ]);
        }else {
            this.bannerError("crazysdk.requestBanner not found");
        }
    };
    
    this.hideMobileBanner = function(){
        _bMobileBannerActive = false;
        $("#"+BANNER_MOBILE).hide();
    };
    
    this.addEventListener = function( iEvent,cbCompleted, cbOwner ){
        _aCbCompleted[iEvent]=cbCompleted;
        _aCbOwner[iEvent] = cbOwner; 
    };
    
    this._initListener = function(){
        crazysdk.addEventListener('adStarted', this.adStarted); // mute sound
        crazysdk.addEventListener('adFinished', this.adFinished); // reenable sound, enable ui
        crazysdk.addEventListener('adError', this.adError); // reenable sound, enable ui
        
        crazysdk.addEventListener('bannerRendered', this.bannerRendered);
        
        crazysdk.addEventListener('bannerError', this.bannerError);
    };
    
    this._removeListener = function(){
        crazysdk.removeEventListener('adStarted', this.adStarted);
        crazysdk.removeEventListener('adFinished', this.adFinished);
        crazysdk.removeEventListener('adError', this.adError);
    };
    
    this.adStarted = function(){
        console.log("adStarted");
        if(_aCbCompleted[ON_ADS_STARTED]){
            _aCbCompleted[ON_ADS_STARTED].call(_aCbOwner[ON_ADS_STARTED]);
        }
    };
    
    this.adFinished = function(){
        console.log("adFinished");
        if(_aCbCompleted[ON_ADS_FINISHED]){
            _aCbCompleted[ON_ADS_FINISHED].call(_aCbOwner[ON_ADS_FINISHED]);
        }
    };
    
    this.adError = function(){
        console.log("adError");
        if(_aCbCompleted[ON_ADS_ERROR]){
            _aCbCompleted[ON_ADS_ERROR].call(_aCbOwner[ON_ADS_ERROR]);
        }
    };
    
    this.bannerRendered = function(evt){
        console.log(evt);
        var iContainerID = evt.containerId;

        switch(iContainerID){
            case BANNER_LEADERBOARD:{
                    console.log(BANNER_LEADERBOARD);
                    if(!_bLeaderboardBannerActive){
                        console.log("enter");
                        s_oCrazyApiManager.hideLeaderboardBanner();
                    }
                    break;
            }
            case BANNER_MEDIUM:{
                    console.log(BANNER_MEDIUM);
                    if(!_bMediumBannerActive){
                        s_oCrazyApiManager.hideMediumBanner();
                    }
                    break;
            }
            case BANNER_MOBILE:{
                    console.log(BANNER_MOBILE);
                    if(!_bMobileBannerActive){
                        s_oCrazyApiManager.hideMobileBanner();
                    }
                    break;
            }
        }

        console.log("bannerRendered:"+iContainerID);
        if(_aCbCompleted[ON_BANNER_RENDERED]){
            _aCbCompleted[ON_BANNER_RENDERED].call(_aCbOwner[ON_BANNER_RENDERED], iContainerID);
        }
    };
    
    this.bannerError = function(evt){
        console.log("bannerError:");
        console.log(evt);
        if(_aCbCompleted[ON_BANNER_ERROR]){
            _aCbCompleted[ON_BANNER_ERROR].call(_aCbOwner[ON_BANNER_ERROR]);
        }
    };
    
    this._init();
}


